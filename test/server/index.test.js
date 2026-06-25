import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { spawnFoodAndBonus, initBots } from '../../src/controlleur/Initialisation.js';

describe('server generations', () => {
    it('should spawn 50 items', () => {
        const foodPositions = [];
        spawnFoodAndBonus(50, foodPositions, 4000);

        assert.equal(50, foodPositions.length);
    });

    it('should spawn 50 bots', () => {
        const playersList = new Map();
        initBots(50, playersList, 4000);

        assert.equal(50, playersList.size);
    });
});
