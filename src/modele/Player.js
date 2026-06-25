const MAXPLAYERSIZE = 400;

export default class Player {
	pseudo;
	image;
	score;
	positionX;
	positionY;
	speed;
	isAlive;
	invincible;
	isFreeze;
	isBot;
	target;

	constructor() {
		this.pseudo = 'UNKNOWN';
		this.image = 'steve';
		this.score = 0;
		this.positionX = 0;
		this.positionY = 0;
		this.speed = 6;
		this.isAlive = false;
		this.invincible = false;
		this.isFreeze = false;
		this.isBot = false;
	}

	isEquals(player) {
		return (
			this.pseudo === player.pseudo &&
			this.image === player.image &&
			this.positionX === player.positionX &&
			this.positionY === player.positionY
		);
	}
}
