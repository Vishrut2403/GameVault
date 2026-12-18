export const TAGS_PER_GAME = 5;

/** Names of a game's most-voted Steam tags, strongest first. */
export function topTagNames(tags: { tagid: number; weight?: number }[] | undefined, names: Map<number, string>): string[] {
	return [...(tags ?? [])]
		.sort((a, b) => (b.weight ?? 0) - (a.weight ?? 0))
		.flatMap((tag) => names.get(tag.tagid) ?? [])
		.slice(0, TAGS_PER_GAME);
}
