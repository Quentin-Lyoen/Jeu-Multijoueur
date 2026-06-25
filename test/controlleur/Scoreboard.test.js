import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import Player from '../../src/modele/Player.js';
import Scoreboard from '../../src/controlleur/Scoreboard.js';

describe('Scoreboard', () => {
    it('Player should enterring into scoreboard if not full', () => {
        const scoreboard = new Scoreboard();
        const player = new Player();
        
        assert.strictEqual(scoreboard.canEnterringScoreboard(player), true);
    });

    it('Player should enterring into scoreboard if full and have better score', () => {
        const scoreboard = new Scoreboard();

        scoreboard.playerList.push(new Player());
        scoreboard.playerList.push(new Player());
        scoreboard.playerList.push(new Player());
        scoreboard.playerList.push(new Player());
        scoreboard.playerList.push(new Player());
        
        const newPlayer = new Player();
        newPlayer.score = 1000;
        
        assert.strictEqual(scoreboard.canEnterringScoreboard(newPlayer), true);
    });


    it('Player shouldnt enterring into scoreboard if full and havent better score', () => {
        const scoreboard = new Scoreboard();

        scoreboard.playerList.push(new Player());
        scoreboard.playerList.push(new Player());
        scoreboard.playerList.push(new Player());
        scoreboard.playerList.push(new Player());
        scoreboard.playerList.push(new Player());
        
        const newPlayer = new Player();
        newPlayer.score = 0;
        
        assert.strictEqual(scoreboard.canEnterringScoreboard(newPlayer), false);
    });


    it('Player should be add to scoreboard if he can', () => {
        const scoreboard = new Scoreboard();

        const player1 = new Player();
        player1.pseudo = "player1";
        scoreboard.playerList.push(player1);

        const player2 = new Player();
        player1.pseudo = "player2";
        scoreboard.playerList.push(player2);

        const player3 = new Player();
        player1.pseudo = "player3";
        scoreboard.playerList.push(player3);

        const player4 = new Player();
        player1.pseudo = "player4";
        scoreboard.playerList.push(player4);
        
        const newPlayer = new Player();
        newPlayer.pseudo = "leo";
        newPlayer.score = -1;

        scoreboard.addPlayerToScoreboard(newPlayer);
        
        assert.strictEqual(scoreboard.playerList[4].pseudo, newPlayer.pseudo);

        const newPlayer2 = new Player();
        newPlayer2.pseudo = "dylan";
        newPlayer2.score = 100;

        scoreboard.addPlayerToScoreboard(newPlayer2);

        assert.strictEqual(scoreboard.playerList[0].pseudo, newPlayer2.pseudo);
    });
});
