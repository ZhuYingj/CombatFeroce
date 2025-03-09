import { Injectable } from '@angular/core';
import { FormPlayer } from '@common/interfaces/form-player';
import { Game } from '@common/interfaces/game';
import { Lobby } from '@common/interfaces/lobby';

@Injectable({
    providedIn: 'root',
})
export class InGameService {
    selectedGame: Game | null = null;
    selfPlayer: FormPlayer | null;
    lobby: Lobby | null;
    selectedPlayer: FormPlayer | null; 
    selectedAvatarIndex :number | null;
    usedAvatars: number[] = [];
    isJoinLobbyPage = false;   

    clearData() {
        this.selectedGame = null;
        this.selfPlayer = null;
        this.lobby = null;
        this.selectedPlayer = null;
        this.selectedAvatarIndex = null;
        this.usedAvatars = [];
        this.isJoinLobbyPage = false;
    }

}
