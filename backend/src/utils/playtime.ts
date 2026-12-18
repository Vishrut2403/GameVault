/** Online plus offline minutes, as the Steam client shows; GetOwnedGames reports them separately. */
export function totalPlaytime(game: { playtime_forever?: number; playtime_disconnected?: number }): number {
	return (game.playtime_forever || 0) + (game.playtime_disconnected || 0);
}

/** Saved playtime to measure new play from; rows saved before offline time was counted get it added first. */
export function playtimeBaseline(savedMinutes: number, platformData: unknown, offlineMinutes: number): number {
	const countsOffline = typeof (platformData as { offlineMinutes?: unknown } | null)?.offlineMinutes === 'number';
	return countsOffline ? savedMinutes : savedMinutes + offlineMinutes;
}
