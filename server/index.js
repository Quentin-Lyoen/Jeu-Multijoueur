import http from 'http';
import { Server as IOServer } from 'socket.io';
import {
	moveBot,
	movePlayer,
	playerGrowing,
} from '../src/controlleur/PlayerMechanics.js';
import Scoreboard from '../src/controlleur/Scoreboard.js';
import { waitFreezeBonus } from '../src/controlleur/Timeout.js';
import {
	spawnFoodAndBonus,
	initBots,
	generateRandomCoordinates,
} from '../src/controlleur/Initialisation.js';

const playersList = new Map();
const foodPositions = [];
const speedBonusPositions = [];
const invincibleBonusPositions = [];
const freezeBonusPositions = [];
const mapSize = 4000;
const scoreBoard = new Scoreboard();
const MAXPLAYERSIZE = 400;

const playerBasicSpeed = 6;
const playerBonusSpeed = 9;

const httpServer = http.createServer((req, res) => {
	res.statusCode = 200;
	res.setHeader('Content-Type', 'text/plain');
	res.end('Serveur HTTP fonctionnel');
});

function getPlayersList() {
	return playersList.values();
}

function convertValuesInArray(valuesTab) {
	return Array.from(valuesTab);
}

function botMovement() {
	convertValuesInArray(getPlayersList().filter(player => player.isBot)).forEach(
		bot => {
			if (bot.isBot) {
				moveBot(
					bot,
					convertValuesInArray(getPlayersList().filter(player => !player.isBot))
				);

				foodPositions.forEach((food, index) => {
					if (playerIsEatingItem(bot, food)) {
						foodPositions.splice(index, 1);
						playerGrowing(bot);
						spawnFoodAndBonus(1, foodPositions, mapSize);
					}
				});

				speedBonusPositions.forEach((speedBonus, index) => {
					if (playerIsEatingItem(bot, speedBonus)) {
						speedBonusPositions.splice(index, 1);
						bot.speed = playerBonusSpeed;
						setTimeout(() => {
							bot.speed = playerBasicSpeed;
						}, 3000);
						spawnFoodAndBonus(1, speedBonusPositions, mapSize);
					}
				});

				invincibleBonusPositions.forEach((invincibleBonus, index) => {
					if (playerIsEatingItem(bot, invincibleBonus)) {
						invincibleBonusPositions.splice(index, 1);

						spawnFoodAndBonus(1, invincibleBonusPositions, mapSize);
						bot.invincible = true;
						setTimeout(() => {
							bot.invincible = false;
						}, 5000);
					}
				});

				freezeBonusPositions.forEach((freezeBonus, index) => {
					if (playerIsEatingItem(bot, freezeBonus)) {
						freezeBonusPositions.splice(index, 1);

						spawnFoodAndBonus(1, freezeBonusPositions, mapSize);
						convertValuesInArray(getPlayersList()).forEach(player => {
							if (bot.pseudo !== player.pseudo) {
								player.isFreeze = true;
								waitFreezeBonus(player);
							}
						});
					}
				});

				playersList.forEach((otherPlayer, otherId) => {
					if (
						bot.pseudo !== otherPlayer.pseudo &&
						bot.score > otherPlayer.score
					) {
						if (playerIsEatingPlayer(bot, otherPlayer)) {
							bot.score += otherPlayer.score;
							otherPlayer.isAlive = false;
							io.to(otherId).emit('player-eaten', otherPlayer);
							playersList.delete(otherId);
							if (otherPlayer.isBot) {
								initBots(1, playersList, mapSize);
							}
						}
					}
				});
			}
		}
	);
}

const port = 8080;
httpServer.listen(port, () => {
	console.log(`Serveur démarré sur le port ${port}`);
	spawnFoodAndBonus(100, foodPositions, mapSize - 200);
	spawnFoodAndBonus(5, speedBonusPositions, mapSize - 200);
	spawnFoodAndBonus(5, invincibleBonusPositions, mapSize - 200);
	spawnFoodAndBonus(5, freezeBonusPositions, mapSize - 200);
	initBots(3, playersList, mapSize);
	setInterval(botMovement, 1000 / 60);
});

const io = new IOServer(httpServer, { cors: true });
io.on('connection', socket => {
	console.log(`Nouvelle connexion du client ${socket.id}`);
	io.to(socket.id).emit(
		'players-changed',
		convertValuesInArray(getPlayersList()).sort((a, b) => b.score - a.score),
		foodPositions,
		speedBonusPositions,
		invincibleBonusPositions,
		freezeBonusPositions
	);
	socket.on('player', player => {
		const spawnCoordinates = generateRandomCoordinates(mapSize);
		player.positionX = spawnCoordinates.x;
		player.positionY = spawnCoordinates.y;
		playersList.set(socket.id, player);
		io.emit(
			'players-changed',
			convertValuesInArray(getPlayersList()),
			foodPositions,
			speedBonusPositions,
			invincibleBonusPositions,
			freezeBonusPositions
		);
	});
	socket.on('disconnect', () => {
		if (playersList.delete(socket.id))
			io.emit(
				'players-changed',
				convertValuesInArray(getPlayersList()),
				foodPositions,
				speedBonusPositions,
				invincibleBonusPositions,
				freezeBonusPositions
			);
	});

	socket.on('mouse-movement', (newplayer, mouseX, mouseY) => {
		let player = playersList.get(socket.id);

		if (!player) {
			player = newplayer;
			playersList.set(socket.id, player);
		} else {
			player.positionX = newplayer.positionX;
			player.positionY = newplayer.positionY;
		}

		const dx = mouseX - player.positionX;
		const dy = mouseY - player.positionY;
		const distance = Math.sqrt(dx * dx + dy * dy);

		if (distance > 1) {
			const directionX = dx / distance;
			const directionY = dy / distance;

			let vitesse = player.speed - 0.05 * player.score;
			if (vitesse < 1) vitesse = 1;
			movePlayer(
				player,
				player.positionX + directionX * vitesse,
				player.positionY + directionY * vitesse
			);
		}

		io.to(socket.id).emit('player-update', player);

		checkCollisions(player, socket);

		io.emit(
			'players-changed',
			convertValuesInArray(getPlayersList()).sort((a, b) => b.score - a.score),
			foodPositions,
			speedBonusPositions,
			invincibleBonusPositions,
			freezeBonusPositions
		);
	});

	socket.on('keyboard-key-pressed', (newplayer, keys) => {
		let player = playersList.get(socket.id);
		if (!player) {
			player = newplayer;
			playersList.set(socket.id, player);
		} else {
			player.positionX = newplayer.positionX;
			player.positionY = newplayer.positionY;
		}

		let xVitesse = 0;
		let yVitesse = 0;

		if (keys.includes('ArrowRight') || keys.includes('d'))
			xVitesse += player.speed;
		if (keys.includes('ArrowLeft') || keys.includes('q'))
			xVitesse -= player.speed;
		if (keys.includes('ArrowDown') || keys.includes('s'))
			yVitesse += player.speed;
		if (keys.includes('ArrowUp') || keys.includes('z'))
			yVitesse -= player.speed;

		movePlayer(
			player,
			player.positionX + xVitesse,
			player.positionY + yVitesse
		);
		io.to(socket.id).emit('player-update', player);
		checkCollisions(player, socket);

		io.emit(
			'players-changed',
			convertValuesInArray(getPlayersList()).sort((a, b) => b.score - a.score),
			foodPositions,
			speedBonusPositions,
			invincibleBonusPositions,
			freezeBonusPositions
		);
	});

	socket.on('ask-scoreboard', () => {
		io.to(socket.id).emit('scoreboard', scoreBoard.playerList);
	});
});

function playerIsEatingItem(player, item) {
	const playerSize = Math.min(75 + player.score, MAXPLAYERSIZE);
	const halfSize = playerSize / 2;

	const leftEdge = player.positionX - halfSize;
	const rightEdge = player.positionX + halfSize;
	const topEdge = player.positionY - halfSize;
	const bottomEdge = player.positionY + halfSize;

	return (
		item.x >= leftEdge &&
		item.x <= rightEdge &&
		item.y >= topEdge &&
		item.y <= bottomEdge
	);
}

function playerIsEatingPlayer(player, otherPlayer) {
	if (otherPlayer.invincible) {
		return false; // Le joueur ne peut pas être mangé s'il est invincible
	}

	const otherPlayerSize = Math.min(75 + otherPlayer.score, MAXPLAYERSIZE);

	return (
		player.positionX >= otherPlayer.positionX - otherPlayerSize &&
		player.positionX <= otherPlayer.positionX + otherPlayerSize &&
		player.positionY >= otherPlayer.positionY - otherPlayerSize &&
		player.positionY <= otherPlayer.positionY + otherPlayerSize
	);
}

function waitSpeedBonus(player) {
	setTimeout(() => {
		player.speed = playerBasicSpeed;
	}, 3000);
}

function waitInvincibleBonus(player) {
	setTimeout(() => {
		player.invincible = false;
	}, 5000);
}

function checkCollisions(player, socket) {
	foodPositions.forEach((food, index) => {
		if (playerIsEatingItem(player, food)) {
			foodPositions.splice(index, 1);
			playerGrowing(player);
			if (scoreBoard.canEnterringScoreboard(player)) {
				scoreBoard.addPlayerToScoreboard(player);
			}
			spawnFoodAndBonus(1, foodPositions, mapSize - 200);
			io.to(socket.id).emit('player-grown', player);
		}
	});

	speedBonusPositions.forEach((speedBonus, index) => {
		if (playerIsEatingItem(player, speedBonus)) {
			speedBonusPositions.splice(index, 1);
			player.speed = playerBonusSpeed;
			waitSpeedBonus(player);
			spawnFoodAndBonus(1, speedBonusPositions, mapSize - 200);
			io.to(socket.id).emit('player-speedBonus');
			io.to(socket.id).emit('player-update', player);
		}
	});

	invincibleBonusPositions.forEach((invincibleBonus, index) => {
		if (playerIsEatingItem(player, invincibleBonus)) {
			invincibleBonusPositions.splice(index, 1);
			player.invincible = true;
			spawnFoodAndBonus(1, invincibleBonusPositions, mapSize - 200);
			waitInvincibleBonus(player);
			io.to(socket.id).emit('player-update', player);
		}
	});

	freezeBonusPositions.forEach((freezeBonus, index) => {
		if (playerIsEatingItem(player, freezeBonus)) {
			freezeBonusPositions.splice(index, 1);

			spawnFoodAndBonus(1, freezeBonusPositions, mapSize - 200);

			convertValuesInArray(getPlayersList()).forEach(p => {
				if (p.pseudo !== player.pseudo) {
					p.isFreeze = true;
					waitFreezeBonus(p);
				}
			});
		}
	});

	playersList.forEach((otherPlayer, otherId) => {
		if (socket.id !== otherId && player.score > otherPlayer.score) {
			if (playerIsEatingPlayer(player, otherPlayer)) {
				otherPlayer.isAlive = false;
				io.to(socket.id).emit('player-update', otherPlayer);
				io.to(otherId).emit('player-eaten', otherPlayer);
				playersList.delete(otherId);
				if (otherPlayer.isBot) {
					initBots(1, playersList, mapSize);
				}
				player.score += otherPlayer.score;
				io.to(socket.id).emit('player-grown', player);
				if (scoreBoard.canEnterringScoreboard(player)) {
					scoreBoard.addPlayerToScoreboard(player);
				}
			}
		}
	});
}
