import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { GameItemTypes } from '@common/enums/game-item-types';
import { FormPlayer } from '@common/interfaces/form-player';
import { Game } from '@common/interfaces/game';
import { Lobby } from '@common/interfaces/lobby';
import { getCostTile, Tile } from '@common/interfaces/tile';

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
    constructor() {
        this.handleUpdateGame();
        this.handleDebugUpdates();
        this.handleGuestLeftGame();
        if (this.selfPlayer) {
            this.selfPlayer.stats.movement = this.selfPlayer.stats.speed;
        }
    }

    isMovementPossible(currentTile:Tile,targetTile: Tile): boolean {
        if (!currentTile || !targetTile) return false;
    
        const isAdjacent =
            (Math.abs(currentTile.position.x - targetTile.position.x) === 1 && currentTile.position.y === targetTile.position.y) ||
            (Math.abs(currentTile.position.y - targetTile.position.y) === 1 && currentTile.position.x === targetTile.position.x);
    
        if (!isAdjacent) return false;
    
        const movementCost = getCostTile(targetTile);
        return this.selfPlayer?.stats.movement! >= movementCost;
    }
    
    movePlayer(targetTile: Tile): void {
        if (!this.selectedGame?.map || !this.lobby) return;
    
        const map = this.selectedGame.map;
        const currentTile = map.find((t) => t.player?.name === this.selfPlayer?.name);
    
        if (!currentTile || !this.isMovementPossible(currentTile,targetTile)) return;
    
        currentTile.player=undefined;
        if (this.selfPlayer) {
            targetTile.player = this.selfPlayer;
        }
        console.log(this.selfPlayer?.stats.movement);
        const cost = getCostTile(targetTile);
        if (this.selfPlayer?.stats.movement !== undefined) {
            console.log(this.selfPlayer.stats.movement);
            console.log("HERE",cost);
            this.selfPlayer.stats.movement = this.selfPlayer.stats.movement - cost;
        }
        console.log(this.selfPlayer?.stats.movement);

        this.socketClientService.send('updateGame', this.lobby);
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

    private handleDebugUpdates() {
        this.socketClientService.on('debugModeToggled', (data: { lobbyCode: string; isDebugMode: boolean; message: string }) => {
            this.isDebugMode = data.isDebugMode;
            alert(data.message);
        });
            alert(data.message);
        });
    }
}
