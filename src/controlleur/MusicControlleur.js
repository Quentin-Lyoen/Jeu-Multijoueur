export default class MusicControlleur {
	backgroundMusic;
	orbSound;
	deadSound;
	speedSound;

	constructor() {
		this.backgroundMusic = new Audio('/audios/musique.mp3');
		this.orbSound = new Audio('/audios/orb.mp3');
		this.deadSound = new Audio('/audios/dead.mp3');
		this.speedSound = new Audio('/audios/speed.mp3');
	}

	playBackgroundMusic() {
		this.backgroundMusic.loop = true;
		this.backgroundMusic.play();
	}

	playOrbSound() {
		this.orbSound.currentTime = 0;
		this.orbSound.play();
	}

	playDeadSound() {
		this.deadSound.currentTime = 0;
		this.deadSound.play();
	}

	playSpeedSound() {
		this.speedSound.currentTime = 0;
		this.speedSound.play();
	}
}
