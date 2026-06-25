export function waitSpeedBonus(player) {
	setTimeout(() => {
		player.speed = 6;
	}, 3000);
}

export function waitInvincibleBonus(player) {
	setTimeout(() => {
		player.invincible = false;
	}, 5000);
}

export function waitFreezeBonus(player) {
	setTimeout(() => {
		player.isFreeze = false;
	}, 3000);
}
