export function showScoreboard(playerList, tab) {
	tab.innerHTML = '';

	for (let i = 0; i < playerList.length; i++) {
		tab.innerHTML += `<tr>
		  <th scope="row">${i + 1}</th>
		  <td>${playerList[i].pseudo}</td>
		  <td>${playerList[i].score}</td>
		</tr>`;
	}
}

export function showRejouer(playerData, timer) {
	const scoreStat = document.querySelector('#food-stat');
	const timeStat = document.querySelector('#time-stat');

	const authent = document.querySelector('#authent');

	const rejouer = document.querySelector('#rejouer');

	scoreStat.innerHTML = `SCORE : ${playerData.score}`;
	timeStat.innerHTML = `Vous avez survécu ${timer.minutes} minutes et ${timer.remainingSeconds} secondes`;
	const stats = document.querySelector('.game-stats');
	stats.style.display = 'none';
	rejouer.classList.add('active');
	const btnRejouer = rejouer.querySelector('#bRejouer');
	btnRejouer.addEventListener('click', event => {
		event.preventDefault();
		authent.classList.add('active');
		rejouer.classList.remove('active');
	});
}
