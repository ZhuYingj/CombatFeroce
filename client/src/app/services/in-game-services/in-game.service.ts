import { Injectable } from '@angular/core';
import { FormPlayer } from '@common/interfaces/form-player';
import { Game } from '@common/interfaces/game';
import { Lobby } from '@common/interfaces/lobby';

@Injectable({
    providedIn: 'root',
})
export class InGameService {
    selectedGame: Game | null = null;
    selfPlayer: FormPlayer | null;
    lobby: Lobby | null;
    selectedAvatarIndex: number | null;
    usedAvatars: number[] = [];
    isJoinLobbyPage = false;
    playerOrder: FormPlayer[] = [];
    currentActivePlayer: FormPlayer | null;

    setBattlesWon(): void {
        this.lobby?.players.forEach(player => {
            player.stats.battlesWon = 0;
        });
    }

    calculateRemainingMouvement(){
        if(this.selfPlayer){
            this.selfPlayer.stats.movement = this.selfPlayer.stats.speed;
        }
    }

    clearData() {
        this.selectedGame = null;
        this.selfPlayer = null;
        this.lobby = null;
        this.selectedAvatarIndex = null;
        this.usedAvatars = [];
        this.isJoinLobbyPage = false;
        this.playerOrder = [];
        this.currentActivePlayer = null;
    }

    initializeTurnOrder(): void {
    if(this.lobby){
        this.playerOrder = [...this.lobby.players]
            .sort((a, b) => b.stats.speed - a.stats.speed || Math.random() - 0.5);
        }
    }


}
