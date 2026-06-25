const MAXPLAYERSIZE = 400;
const mapSize = 4000;

export function movePlayer(player, x, y) {
	if (!player.isFreeze) {
		let playerSize = calculatePlayerSize(player);

		if (playerSize > MAXPLAYERSIZE) {
			playerSize = MAXPLAYERSIZE;
		}
		if (x >= 0 && x <= mapSize - playerSize) {
			player.positionX = x;
		}

		if (y >= 0 && y <= mapSize - playerSize) {
			player.positionY = y;
		}
	}
}

export function moveBot(bot, playerList) {
	if (playerList.length != 0 && !bot.isFreeze) {
		const dx = playerList[playerList.length - 1].positionX - bot.positionX;
		const dy = playerList[playerList.length - 1].positionY - bot.positionY;
		const distance = Math.sqrt(dx * dx + dy * dy);

		if (distance > 1) {
			const directionX = dx / distance;
			const directionY = dy / distance;
			let vitesse = bot.speed - 0.025 * bot.score;
			if (vitesse < 1) vitesse = 1;

			bot.positionX += directionX * vitesse;
			bot.positionY += directionY * vitesse;
		}
	}
}

export function playerGrowing(player) {
	player.score = player.score + 1;
}

export function calculatePlayerSize(player) {
	let playerSize = 75 + player.score;
	if (playerSize > MAXPLAYERSIZE) {
		playerSize = MAXPLAYERSIZE;
	}
	return playerSize;
}
