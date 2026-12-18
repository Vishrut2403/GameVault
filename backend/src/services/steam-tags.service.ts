import axios from 'axios';
import prisma from '../prisma';
import { topTagNames } from '../utils/tags';

const API = 'https://api.steampowered.com';
const ITEMS_PER_REQUEST = 100;
const apiKey = () => process.env.STEAM_API_KEY || undefined;

let tagNames: Map<number, string> | null = null;

async function loadTagNames(): Promise<Map<number, string>> {
	if (!tagNames) {
		const { data } = await axios.get(`${API}/IStoreService/GetTagList/v1/`, { params: { key: apiKey(), language: 'english' }, timeout: 10_000 });
		const tags: { tagid: number; name: string }[] = data?.response?.tags ?? [];
		if (tags.length === 0) throw new Error('Steam returned no tag names');
		tagNames = new Map(tags.map((tag) => [tag.tagid, tag.name]));
	}
	return tagNames;
}

async function fetchTags(appIds: string[]): Promise<Map<string, string[]>> {
	const names = await loadTagNames();
	const result = new Map<string, string[]>();
	for (let i = 0; i < appIds.length; i += ITEMS_PER_REQUEST) {
		const input = {
			ids: appIds.slice(i, i + ITEMS_PER_REQUEST).map((id) => ({ appid: Number(id) })),
			context: { language: 'english', country_code: 'IN' },
			data_request: { include_tag_count: 20 },
		};
		const { data } = await axios.get(`${API}/IStoreBrowseService/GetItems/v1/`, {
			params: { key: apiKey(), input_json: JSON.stringify(input) },
			timeout: 10_000,
		});
		for (const item of data?.response?.store_items ?? []) {
			result.set(String(item.appid), topTagNames(item.tags, names));
		}
	}
	return result;
}

/** Give untagged library and wishlist games their Steam tags; games that have any keep them. Never throws. */
export async function fillMissingTags(userId: string): Promise<void> {
	try {
		const library = await prisma.libraryGame.findMany({
			where: { userId, platform: 'steam', OR: [{ userTags: { isEmpty: true } }, { userTags: { equals: null } }] },
			select: { id: true, platformGameId: true },
		});
		const wishlist = await prisma.steamWishlist.findMany({
			where: { userId, NOT: { appId: { startsWith: 'manual_' } }, OR: [{ tags: { isEmpty: true } }, { tags: { equals: null } }] },
			select: { id: true, appId: true },
		});
		const appIds = [...new Set([...library.map((g) => g.platformGameId), ...wishlist.map((w) => w.appId)])];
		if (appIds.length === 0) return;

		const tags = await fetchTags(appIds);
		for (const game of library) {
			const found = tags.get(game.platformGameId);
			if (found?.length) await prisma.libraryGame.update({ where: { id: game.id }, data: { userTags: found } });
		}
		for (const item of wishlist) {
			const found = tags.get(item.appId);
			if (found?.length) await prisma.steamWishlist.update({ where: { id: item.id }, data: { tags: found } });
		}
	} catch (error) {
		console.error('Filling Steam tags failed:', error instanceof Error ? error.message : 'unknown error');
	}
}
