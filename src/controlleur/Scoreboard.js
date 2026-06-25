export default class Scoreboard {
	playerList;

	constructor() {
		this.playerList = [];
	}

	canEnterringScoreboard(player) {
		if (this.playerList.length < 5) {
			return true;
		} else {
			if (this.playerList[4].score < player.score) {
				return true;
			}
		}

		return false;
	}

	addPlayerToScoreboard(player) {
		this.playerList = this.playerList.filter(p => p.pseudo !== player.pseudo);

		if (this.canEnterringScoreboard(player)) {
			const pseudo = player.pseudo;
			const score = player.score;
			this.playerList.push({ pseudo: pseudo, score: score });
		}

		this.playerList.sort((a, b) => b.score - a.score);
	}
}
