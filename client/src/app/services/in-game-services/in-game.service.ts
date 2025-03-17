import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { GameItemTypes } from '@common/enums/game-item-types';
import { FormPlayer } from '@common/interfaces/form-player';
import { Game } from '@common/interfaces/game';
import { Lobby } from '@common/interfaces/lobby';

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
    currentActivePlayer: FormPlayer;
    socketClientService = inject(SocketClientService);
    private numberOfPlayers: number;
    private router = inject(Router);

    constructor() {
        this.handleUpdateGame();
        this.handleDebugUpdates();
        this.handleGuestLeftGame();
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
    }

    initializeTurnOrder(): void {
        if (this.lobby) {
            this.playerOrder = [...this.lobby.players];
            this.currentActivePlayer = this.playerOrder[0];
        }
    }

    private handleGuestLeftGame() {
        this.socketClientService.on('guestLeftGame', (player: FormPlayer) => {
            this.lobby?.game.map.forEach((tile) => {
                if (tile.player?.name === player.name) {
                    delete tile.player;
                    delete tile.object;
                }
            });

            this.numberOfPlayers -= 1;
            if (this.numberOfPlayers === 1) {
                this.router.navigate(['/home']);
                alert('Vous etes le dernier joueur dans la partie');
            }
        });
    }

    private handleUpdateGame() {
        this.socketClientService.on('updateGame', (updatedGame: Lobby) => {
            this.lobby = updatedGame;
            this.numberOfPlayers = updatedGame.players.length;
            this.lobby.game.map.forEach((tile) => {
                if (tile.object?.type === GameItemTypes.STARTPOINT && !tile.player) {
                    delete tile.object;
                }
            });
        });
    }

    private handleDebugUpdates() {
        this.socketClientService.on('debugModeToggled', (data: { lobbyCode: string; isDebugMode: boolean; message: string }) => {
            this.isDebugMode = data.isDebugMode;
            alert(data.message);
        });
    }
}
