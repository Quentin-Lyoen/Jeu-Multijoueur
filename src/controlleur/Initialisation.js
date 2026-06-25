import Player from '../modele/Player.js';
import crypto from 'crypto';

export function spawnFoodAndBonus(number, tabPosition, mapSize) {
	for (let i = 0; i < number; i++) {
		tabPosition.push(generateRandomCoordinates(mapSize));
	}
}

export function initBots(nb, playersList, mapSize) {
	for (let index = 0; index < nb; index++) {
		const player = new Player();
		player.isBot = true;
		player.pseudo = `bot${parseInt(Math.random() * 1000)}`;
		player.score = parseInt(Math.random() * 100);
		const spawnCoordinates = generateRandomCoordinates(mapSize);
		player.positionX = spawnCoordinates.x;
		player.positionY = spawnCoordinates.y;
		let added = false;
		while (!added) {
			const hash = crypto.randomBytes(20).toString('hex');
			if (!playersList.has(hash)) {
				playersList.set(hash, player);
				added = true;
			}
		}
	}
}

export function generateRandomCoordinates(mapSize) {
	return {
		x: Math.random() * mapSize,
		y: Math.random() * mapSize,
	};
}
