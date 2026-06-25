import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { playerGrowing } from '../../src/controlleur/PlayerMechanics.js';
import { movePlayer } from '../../src/controlleur/PlayerMechanics.js';
import Player from '../../src/modele/Player.js';

describe('PlayerMechanics', () => {
	it('should increment player score', () => {
		const player = new Player();
		assert.strictEqual(player.score, 0);
		playerGrowing(player);
		assert.strictEqual(player.score, 1);
	});

	it('should increment player positions', () => {
		const player = new Player();
		movePlayer(player,player.positionX + 1, player.positionY + 2);
		assert.strictEqual(player.positionX, 1);
		assert.strictEqual(player.positionY, 2);
	});

	it('should decrement player positions', () => {
		const player = new Player();
		player.positionX = 1;
		player.positionY = 2;
		movePlayer(player, player.positionX -1, player.positionY -2);
		assert.strictEqual(player.positionX, 0);
		assert.strictEqual(player.positionY, 0);
	});

	it("can't increment player positions", () => {
		const player = new Player();
		player.positionX = 1;
		player.positionY = 2;
		movePlayer(player, 4000, 4000);
		assert.strictEqual(player.positionX, 1);
		assert.strictEqual(player.positionY, 2);
	});

	it("can't decrement player positions", () => {
		const player = new Player();
		player.positionX = 1;
		player.positionY = 2;
		movePlayer(player, -1, -2);
		assert.strictEqual(player.positionX, 1);
		assert.strictEqual(player.positionY, 2);
	});
});
