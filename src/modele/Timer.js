export default class Timer {
	seconds;
	minutes;
	remainingSeconds;

	constructor() {
		this.seconds = 0;
		this.minutes = 0;
		this.remainingSeconds = 0;
	}

	start() {
		const interval = setInterval(() => {
			this.minutes = Math.floor(this.seconds / 60);
			this.remainingSeconds = this.seconds % 60;

			const stats = document.querySelector('.game-stats');
			stats.querySelector('.temps').innerHTML =
				`${this.minutes}:${this.remainingSeconds < 10 ? '0' : ''}${this.remainingSeconds} min`;

			this.seconds++;
		}, 1000);

		return () => clearInterval(interval);
	}

	restart() {
		this.minutes = 0;
		this.seconds = 0;
		this.remainingSeconds = 0;
	}
}
