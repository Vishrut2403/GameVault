import { test } from 'node:test';
import assert from 'node:assert/strict';
import { topTagNames } from './tags';

const names = new Map([[1, 'Action'], [2, 'RPG'], [3, 'Open World'], [4, 'Stealth'], [5, 'Story Rich'], [6, 'Ninja']]);

test('topTagNames keeps the five most-voted tags, strongest first', () => {
	const tags = [1, 2, 3, 4, 5, 6].map((tagid) => ({ tagid, weight: tagid * 10 }));
	assert.deepEqual(topTagNames(tags, names), ['Ninja', 'Story Rich', 'Stealth', 'Open World', 'RPG']);
});

test('topTagNames skips unknown tag ids and handles games without tags', () => {
	assert.deepEqual(topTagNames([{ tagid: 99, weight: 50 }, { tagid: 1, weight: 10 }], names), ['Action']);
	assert.deepEqual(topTagNames(undefined, names), []);
});
