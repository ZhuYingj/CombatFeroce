import { BATTLE_TIME, PREP_TIME, TURN_TIME } from '@common/constants/constants';
import { FormPlayer } from '@common/interfaces/form-player';
import { InGameLobby } from '@common/interfaces/lobby';

export class ClassicGameService {
    gameLobbies: { [code: string]: InGameLobby };
    countdowns: { [code: string]: { timeout: NodeJS.Timeout; timeLeft: number } };
    battles: { [code: string]: { timeLeft: number } };
    battleTimeouts: { [code: string]: { timeout: NodeJS.Timeout } };
    remainingCombatAction: { [code: string]: { actionNb: number } };

    constructor() {
        this.gameLobbies = {};
        this.countdowns = {};
        this.battles = {};
        this.battleTimeouts = {};
        this.remainingCombatAction = {};
    }

    initializeLobbyTurns(lobbyCode: string): void {
        this.countdowns[lobbyCode] = { timeout: undefined, timeLeft: undefined };
        this.countdowns[lobbyCode].timeLeft = TURN_TIME + PREP_TIME;
    }
    resetCountdown(lobbyCode: string): number{
        if (this.countdowns[lobbyCode]){
            this.countdowns[lobbyCode].timeLeft = TURN_TIME + PREP_TIME;
            if (++this.gameLobbies[lobbyCode].currentPlayerIndex >= this.gameLobbies[lobbyCode].lobby.players.length){
                this.gameLobbies[lobbyCode].currentPlayerIndex = 0;
            }
        }
        return this.gameLobbies[lobbyCode]? this.gameLobbies[lobbyCode].currentPlayerIndex : -1;
        
    }
    startBattle(lobbyCode: string, initialPlayer: FormPlayer, targetPlayer: FormPlayer): FormPlayer[] {
        this.battles[lobbyCode] = { timeLeft: BATTLE_TIME };
        this.battleTimeouts[lobbyCode] = { timeout: undefined };
        const players = [initialPlayer, targetPlayer];
        if (targetPlayer.stats.speed > initialPlayer.stats.speed) {
            players.reverse();
        }
        return players;
    }

    cleanupAfterGameOver(lobbyCode: string) {
        delete this.gameLobbies[lobbyCode];
        if (this.countdowns[lobbyCode]) {
            clearInterval(this.countdowns[lobbyCode].timeout);
        }
        delete this.countdowns[lobbyCode];

        if (this.battleTimeouts[lobbyCode]) {
            clearInterval(this.battleTimeouts[lobbyCode].timeout);
        }
        delete this.battleTimeouts[lobbyCode];
        delete this.battles[lobbyCode];
    }

    endCombat(lobbyCode: string) {
        if (this.battleTimeouts[lobbyCode]) {
            clearInterval(this.battleTimeouts[lobbyCode].timeout);
        }
        delete this.battleTimeouts[lobbyCode];
        delete this.battles[lobbyCode];
    }
}
