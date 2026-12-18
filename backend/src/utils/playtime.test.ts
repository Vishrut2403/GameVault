import { test } from 'node:test';
import assert from 'node:assert/strict';
import { totalPlaytime, playtimeBaseline } from './playtime';

test('totalPlaytime adds offline minutes to online ones', () => {
	assert.equal(totalPlaytime({ playtime_forever: 13908, playtime_disconnected: 858 }), 14766);
	assert.equal(totalPlaytime({ playtime_forever: 60 }), 60);
	assert.equal(totalPlaytime({}), 0);
});

test('old offline hours are not new play on the first sync that counts them', () => {
	const now = { playtime_forever: 13908 + 45, playtime_disconnected: 858 };
	const baseline = playtimeBaseline(13908, { imgIconUrl: null }, now.playtime_disconnected);
	assert.equal(totalPlaytime(now) - baseline, 45);
	assert.equal(playtimeBaseline(100, null, 20), 120);
});

test('later offline play counts as new play', () => {
	const now = { playtime_forever: 13908, playtime_disconnected: 858 + 30 };
	const baseline = playtimeBaseline(14766, { offlineMinutes: 858 }, now.playtime_disconnected);
	assert.equal(totalPlaytime(now) - baseline, 30);
	assert.equal(playtimeBaseline(100, { offlineMinutes: 0 }, 20), 100);
});

test('minutes moving from the offline to the online counter are not new play', () => {
	const now = { playtime_forever: 14766, playtime_disconnected: 0 };
	assert.equal(totalPlaytime(now) - playtimeBaseline(14766, { offlineMinutes: 858 }, 0), 0);
});
