import Player from './modele/Player.js';
import Timer from './modele/Timer.js';
import { io } from 'socket.io-client';
import MusicControlleur from './controlleur/MusicControlleur.js';
import { calculatePlayerSize } from './controlleur/PlayerMechanics.js';
import { showScoreboard, showRejouer } from './render/Printing.js';

const socket = io(window.location.hostname + ':8080');

const mapSize = 4000;

const player = new Player();

const musicControlleur = new MusicControlleur();

const timer = new Timer();

let isKeyboardDeplacement = false;
let grassLoaded = false;
let foodLoaded = false;
let speedBonusLoaded = false;
let invincibleBonusLoaded = false;
let freezeBonusLoaded = false;

const grassImage = new Image();
grassImage.src = '/images/grass.jpg';

grassImage.addEventListener('load', () => {
	grassLoaded = true;
});

const foodImage = new Image();
foodImage.src = '/images/orb.png';

foodImage.addEventListener('load', () => {
	foodLoaded = true;
});

const speedBonusImage = new Image();
speedBonusImage.src = '/images/speed.png';

speedBonusImage.addEventListener('load', () => {
	speedBonusLoaded = true;
});

const invincibleBonusImage = new Image();
invincibleBonusImage.src = '/images/invincible.png';

invincibleBonusImage.addEventListener('load', () => {
	invincibleBonusLoaded = true;
});

const freezeBonusImage = new Image();
freezeBonusImage.src = '/images/freeze.png';

freezeBonusImage.addEventListener('load', () => {
	freezeBonusLoaded = true;
});

const frozenImage = new Image();
frozenImage.src = '/images/frozen.png';
let frozenImageLoaded = false;

frozenImage.addEventListener('load', () => {
	frozenImageLoaded = true;
});

const speedEffectImage = new Image();
speedEffectImage.src = '/images/speed.gif';
let speedEffectImageLoaded = false;

speedEffectImage.addEventListener('load', () => {
	speedEffectImageLoaded = true;
});

const canvas = document.querySelector('.game'),
	context = canvas.getContext('2d');

const authent = document.querySelector('#authent');

let imageX = canvas.width / 2;
let imageY = canvas.height / 2;

let mouseX = imageX;
let mouseY = imageY;

let isInterval = false;

const canvasResizeObserver = new ResizeObserver(() => resampleCanvas());
canvasResizeObserver.observe(canvas);

const scoreboard = document.querySelector('#classement');

requestAnimationFrame(render);

const authentForm = authent.querySelector('.authent-form');
authentForm.addEventListener('submit', event => {
	event.preventDefault();

	const loginInput = authentForm.querySelector('#loginInput');
	authent.classList.remove('active');

	const title = document.querySelector('#title');
	title.style.display = 'none';
	const stats = document.querySelector('.game-stats');

	player.pseudo = loginInput.value;
	player.positionX = Math.random() * mapSize;
	player.positionY = Math.random() * mapSize;

	player.score = 0;
	player.invincible = false;
	player.isFreeze = false;
	player.speed = 6;

	socket.emit('new-player', player);
	stats.querySelector('.pseudo').innerHTML = player.pseudo;
	stats.querySelector('.score').innerHTML = 'score: ' + player.score;
	stats.querySelector('.temps').innerHTML = 'temps de vie: ' + 0;

	musicControlleur.playBackgroundMusic();

	stats.style.display = 'block';
	player.isAlive = true;

	timer.restart();

	if (!isInterval) {
		setInterval(mouvementSouris, 1000 / 60);
		isInterval = true;
	}
});

timer.start();

const bScore = authent.querySelector('#bScore');

bScore.addEventListener('click', e => {
	e.preventDefault();
	socket.emit('ask-scoreboard');
	socket.on('scoreboard', playerList => {
		showScoreboard(playerList, document.querySelector('.table>tbody'));
	});
	authent.classList.remove('active');
	scoreboard.classList.add('active');
});

const bRetourScoreboard = scoreboard.querySelector('button');
bRetourScoreboard.addEventListener('click', e => {
	e.preventDefault();
	scoreboard.classList.remove('active');
	authent.classList.add('active');
});

const credit = document.querySelector('#credit');
const bCredit = authent.querySelector('#bCredit');
bCredit.addEventListener('click', event => {
	event.preventDefault();
	authent.classList.remove('active');
	credit.classList.add('active');
});

const bRetourCredit = credit.querySelector('button');
bRetourCredit.addEventListener('click', event => {
	event.preventDefault();
	credit.classList.remove('active');
	authent.classList.add('active');
});

function resampleCanvas() {
	canvas.width = canvas.clientWidth;
	canvas.height = canvas.clientHeight;
}

let playerList = [];
let foodPositions = [];
let speedBonusPositions = [];
let invincibleBonusPositions = [];
let freezeBonusPositions = [];

function render() {
	context.clearRect(0, 0, canvas.width, canvas.height);

	context.save();

	if (grassLoaded) {
		const playerSize = calculatePlayerSize(player);
		context.drawImage(
			grassImage,
			-playerSize / 2 - player.positionX + canvas.width / 2,
			-playerSize / 2 - player.positionY + canvas.height / 2,
			mapSize,
			mapSize
		);
	}

	drawAllPlayers(playerList, foodPositions);
	drawFood(foodPositions);
	drawSpeedBonus(speedBonusPositions);
	drawInvincibleBonus(invincibleBonusPositions);
	drawFreezeBonus(freezeBonusPositions);
	drawEffect();

	requestAnimationFrame(render);
}

function drawAllPlayers(players) {
	players.forEach(newPlayer => {
		const playerSize = calculatePlayerSize(newPlayer);
		if (newPlayer.pseudo === player.pseudo) {
			context.drawImage(
				document.querySelector(`#${newPlayer.image}`),
				canvas.width / 2 - playerSize / 2,
				canvas.height / 2 - playerSize / 2,
				playerSize,
				playerSize
			);
		} else {
			const xRelatif =
				canvas.width / 2 + (newPlayer.positionX - player.positionX);
			const yRelatif =
				canvas.height / 2 + (newPlayer.positionY - player.positionY);

			context.drawImage(
				document.querySelector(`#${newPlayer.image}`),
				xRelatif - playerSize / 2,
				yRelatif - playerSize / 2,
				playerSize,
				playerSize
			);

			const fontSize = Math.max(25, playerSize / 4);
			context.font = `${fontSize}px MinecraftRegular`;
			context.fillStyle = 'white';
			context.textAlign = 'center';
			context.fillText(newPlayer.pseudo, xRelatif, yRelatif - 20);
		}
	});
}

function drawFood(foodPositions) {
	if (foodLoaded) {
		foodPositions.forEach(food => {
			const xRelatif = canvas.width / 2 + (food.x - player.positionX);
			const yRelatif = canvas.height / 2 + (food.y - player.positionY);
			context.drawImage(foodImage, xRelatif, yRelatif, 30, 30);
		});
	}
}

function drawSpeedBonus(speedBonusPositions) {
	if (speedBonusLoaded) {
		speedBonusPositions.forEach(speedBonus => {
			const xRelatif = canvas.width / 2 + (speedBonus.x - player.positionX);
			const yRelatif = canvas.height / 2 + (speedBonus.y - player.positionY);
			context.drawImage(speedBonusImage, xRelatif, yRelatif, 30, 30);
		});
	}
}

function drawFreezeBonus(freezeBonusPositions) {
	if (freezeBonusLoaded) {
		freezeBonusPositions.forEach(freezeBonus => {
			const xRelatif = canvas.width / 2 + (freezeBonus.x - player.positionX);
			const yRelatif = canvas.height / 2 + (freezeBonus.y - player.positionY);
			context.drawImage(freezeBonusImage, xRelatif, yRelatif, 30, 30);
		});
	}
}

function drawInvincibleBonus(invincibleBonusPositions) {
	if (invincibleBonusLoaded) {
		invincibleBonusPositions.forEach(invincibleBonus => {
			const xRelatif =
				canvas.width / 2 + (invincibleBonus.x - player.positionX);
			const yRelatif =
				canvas.height / 2 + (invincibleBonus.y - player.positionY);
			context.drawImage(invincibleBonusImage, xRelatif, yRelatif, 30, 30);
		});
	}
}

function drawEffect() {
	if (frozenImageLoaded && player.isFreeze) {
		context.drawImage(frozenImage, 0, 0, canvas.width, canvas.height);
	}
	if (speedEffectImageLoaded && player.speed > 6) {
		context.drawImage(speedEffectImage, 0, 0, canvas.width, canvas.height);
	}

	if (invincibleBonusLoaded && player.invincible) {
		const playerSize = calculatePlayerSize(player);
		context.drawImage(
			invincibleBonusImage,
			canvas.width / 2 - playerSize / 2,
			canvas.height / 2 - playerSize / 2,
			playerSize,
			playerSize
		);
	}
}

canvas.addEventListener('mousemove', event => {
	const rect = canvas.getBoundingClientRect();
	mouseX = event.clientX - rect.left + player.positionX - canvas.width / 2;
	mouseY = event.clientY - rect.top + player.positionY - canvas.height / 2;
	isKeyboardDeplacement = false;
});

function mouvementSouris() {
	if (player.isAlive && !isKeyboardDeplacement) {
		socket.emit('mouse-movement', player, mouseX, mouseY);
	}
}

const pressedKeys = new Set();
let keyPressInterval = null;

window.addEventListener('keydown', event => {
	if (!player.isAlive) return;
	pressedKeys.add(event.key);
	isKeyboardDeplacement = true;

	if (!keyPressInterval) {
		keyPressInterval = setInterval(() => {
			socket.emit('keyboard-key-pressed', player, Array.from(pressedKeys));
		}, 1000 / 60);
	}
});

window.addEventListener('keyup', event => {
	pressedKeys.delete(event.key);

	if (pressedKeys.size === 0) {
		clearInterval(keyPressInterval);
		isKeyboardDeplacement = false;
		keyPressInterval = null;
	}
});

document.querySelectorAll('.avatar-selector button').forEach(button => {
	button.addEventListener('click', event => {
		event.preventDefault();
		player.image = button.querySelector('img').getAttribute('id');
	});
});

socket.on(
	'players-changed',
	(
		players,
		ifoodPositions,
		ispeedBonusPositions,
		iinvincibleBonusPositions,
		ifreezeBonusPositions
	) => {
		if (scoreboard.classList.contains('active')) {
			socket.emit('ask-scoreboard');
			socket.on('scoreboard', playerList => {
				showScoreboard(playerList, document.querySelector('.table>tbody'));
			});
		} else {
			showScoreboard(players, document.querySelector('.gameScores>tbody'));

			playerList = players;
			foodPositions = ifoodPositions;
			speedBonusPositions = ispeedBonusPositions;
			invincibleBonusPositions = iinvincibleBonusPositions;
			freezeBonusPositions = ifreezeBonusPositions;
		}
	}
);

socket.on('player-grown', p => {
	player.positionX = p.positionX;
	player.positionY = p.positionY;
	player.score = p.score;
	musicControlleur.playOrbSound();
	document.querySelector('.game-stats').querySelector('.score').innerHTML =
		'score: ' + p.score;
});

socket.on('player-update', newplayer => {
	player.positionX = newplayer.positionX;
	player.positionY = newplayer.positionY;
	player.score = newplayer.score;
	player.isFreeze = newplayer.isFreeze;
	player.speed = newplayer.speed;
	player.invincible = newplayer.invincible;
});

socket.on('player-eaten', playerData => {
	musicControlleur.playDeadSound();
	player.positionX = playerData.positionX;
	player.positionY = playerData.positionY;
	player.isAlive = playerData.isAlive;
	player.score = playerData.score;

	showRejouer(playerData, timer);
});

socket.on('player-speedBonus', () => {
	musicControlleur.playSpeedSound();
});
