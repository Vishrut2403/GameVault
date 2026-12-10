import type { LibraryGame } from '../types/games.types';

export const GAME_PLACEHOLDER = '/game-placeholder.svg';

// ₹/hour bands set by gaming-café rates: 40 or less matches the cheapest café hour, 80 is a typical one.
export const GREAT_VALUE_PER_HOUR = 40;
export const FAIR_VALUE_PER_HOUR = 80;

export const getGameImage = (game: LibraryGame): string => {
	if (game.imageUrl) return game.imageUrl;
	
	// For Steam games, platformGameId IS the appId
	if (game.platform === 'steam') {
		return `https://cdn.cloudflare.steamstatic.com/steam/apps/${game.platformGameId}/header.jpg`;
	}
	
	return GAME_PLACEHOLDER;
};

export const is100Percent = (game: LibraryGame): boolean => {
	return !!(game.achievementsTotal && game.achievementsTotal > 0 && 
					 game.achievementsEarned === game.achievementsTotal);
};

export const getAchievementPercentage = (game: LibraryGame): number => {
	if (!game.achievementsTotal || game.achievementsTotal === 0) return 0;
	return Math.round(((game.achievementsEarned || 0) / game.achievementsTotal) * 100);
};
