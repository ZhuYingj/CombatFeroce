import { Injectable, inject } from '@angular/core';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { FormPlayer } from '@common/interfaces/form-player';
import { Game } from '@common/interfaces/game';
import { Lobby } from '@common/interfaces/lobby';
// import { Tile } from '@common/interfaces/tile';
// import { GameItemTypes } from '@common/enums/game-item-types';

@Injectable({
    providedIn: 'root',
})
export class InGameService {
    isDebugMode = false;
    selectedGame: Game | null = null;
    selfPlayer: FormPlayer | null;
    lobby: Lobby | null;
    selectedAvatarIndex: number | null;
    usedAvatars: number[] = [];
    isJoinLobbyPage = false;
    playerOrder: FormPlayer[] = [];
    currentActivePlayer: FormPlayer | null;
    socketClientService = inject(SocketClientService);

    constructor(){
        this.socketClientService.on('updateGame', (updatedGame: Lobby) => {
            this.lobby= updatedGame;
        });
        this.handleDebugUpdates();
    }

   
    

    private handleDebugUpdates(){
        this.socketClientService.on('debugModeToggled', (data: { lobbyCode: string, isDebugMode: boolean,message:string }) => {
            this.isDebugMode = data.isDebugMode;
            alert(data.message)});  
    }
   

    toggleDebugMode(): void {
        if (this.lobby?.host !== this.selfPlayer?.name) return;
        this.socketClientService.send('toggleDebugMode', { lobbyCode: this.lobby?.code, isDebugMode: !this.isDebugMode });
    }

    setBattlesWon(): void {
        this.lobby?.players.forEach((player) => {
            player.stats.battlesWon = 0;
        });
    }

    calculateRemainingMouvement() {
        if (this.selfPlayer) {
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
        if (this.lobby) {
            this.playerOrder = [...this.lobby.players];
        }
        
    }


}
