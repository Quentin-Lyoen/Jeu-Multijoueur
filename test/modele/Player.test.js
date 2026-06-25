import Player from '../../src/modele/Player.js';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

describe('Player', () => {
	it('should return false if player', () => {
		const player = new Player();
		assert.strictEqual(player.isBot, false);
	});

	it('should return true if bot', () => {
		const player = new Player();
		player.isBot = true;
		assert.strictEqual(player.isBot, true);
	});
});
