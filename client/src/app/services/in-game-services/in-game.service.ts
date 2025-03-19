import { inject, Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { PopupDialogComponent } from '@app/components/popup-dialog/popup-dialog.component';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { GameItemTypes } from '@common/enums/game-item-types';
import { TileTypes } from '@common/enums/tile-type';
import { FormPlayer } from '@common/interfaces/form-player';
import { Lobby } from '@common/interfaces/lobby';
import { getCostTile, Tile } from '@common/interfaces/tile';

@Injectable({
    providedIn: 'root',
})
export class InGameService {
    isDebugMode = false;
    selfPlayer: FormPlayer | null;
    maxHealth: number;
    lobby: Lobby | null;
    selectedAvatarIndex: number | null;
    usedAvatars: number[] = [];
    isJoinLobbyPage = false;

    playerOrder: FormPlayer[] = [];
    currentActivePlayer: FormPlayer;
    socketClientService = inject(SocketClientService);

    inCombatPlayers: FormPlayer[] = [];
    isInAction: boolean = false;
    remainingActions: number = 1;

    activeCombatPlayer: FormPlayer;
    evadeAttemptsRemaining: number = 2;

    private numberOfPlayers: number;
    private router = inject(Router);
    private dialog = inject(MatDialog);

    constructor() {
        this.handleUpdateGame();
        this.handleDebugUpdates();
        this.handleGuestLeftGame();
    }

    getReachableTiles(): Tile[] {
        const reachableTiles: Tile[] = [];
        const priorityQueue: { tile: Tile; movementLeft: number }[] = [];
        const visited = new Map<string, number>();

        const startTile = this.lobby?.game.map.find((tile) => tile.player?.name === this.selfPlayer?.name);
        if (!startTile) return [];

        priorityQueue.push({ tile: startTile, movementLeft: this.selfPlayer?.stats.movement ?? 0 });
        visited.set(startTile.id, 0);

        while (priorityQueue.length > 0) {
            priorityQueue.sort((a, b) => b.movementLeft - a.movementLeft);
            const popped = priorityQueue.pop();
            if (!popped) continue;
            const { tile, movementLeft } = popped;

            if (movementLeft < (visited.get(tile.id) ?? Infinity)) continue;

            reachableTiles.push(tile);
            if (this.lobby?.game.map) {
                for (const neighbor of this.getAdjacentTiles(tile, this.lobby?.game.map)) {
                    if (!this.canMoveToTile(neighbor)) continue;

                    const cost = getCostTile(neighbor);
                    const remainingMovement = movementLeft - cost;

                    if (remainingMovement >= 0 && remainingMovement > (visited.get(neighbor.id) ?? -Infinity)) {
                        priorityQueue.push({ tile: neighbor, movementLeft: remainingMovement });
                        visited.set(neighbor.id, remainingMovement);
                    }
                }
            }
        }
        return reachableTiles;
    }

    getAdjacentTiles(tile: Tile, map: Tile[]): Tile[] {
        const { x, y } = tile.position;
        return map.filter(
            (t) => (t.position.x === x && Math.abs(t.position.y - y) === 1) || (t.position.y === y && Math.abs(t.position.x - x) === 1),
        );
    }

    findShortestPath(player: FormPlayer, destination: Tile, map: Tile[]): Tile[] {
        const startTile = map.find((tile) => tile.player?.name === player.name);
        if (!startTile) return [];

        const cameFrom = new Map<string, Tile>();
        const costSoFar = new Map<string, number>();
        const priorityQueue: { tile: Tile; cost: number }[] = [];

        priorityQueue.push({ tile: startTile, cost: 0 });
        costSoFar.set(startTile.id, 0);

        while (priorityQueue.length > 0) {
            priorityQueue.sort((a, b) => a.cost - b.cost);
            const popped = priorityQueue.shift();
            if (!popped) continue;
            const { tile } = popped;

            if (tile.id === destination.id) break;
            for (const neighbor of this.getAdjacentTiles(tile, map)) {
                if (!this.canMoveToTile(neighbor)) continue;

                const newCost = (costSoFar.get(tile.id) ?? Infinity) + getCostTile(neighbor);

                if (newCost < (costSoFar.get(neighbor.id) ?? Infinity)) {
                    costSoFar.set(neighbor.id, newCost);
                    cameFrom.set(neighbor.id, tile);
                    priorityQueue.push({ tile: neighbor, cost: newCost });
                }
            }
        }

        const path: Tile[] = [];
        let current: Tile | undefined = destination;
        while (current && current.id !== startTile.id) {
            path.unshift(current);
            current = cameFrom.get(current.id);
        }
        return path;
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

    calculateRemainingMovement() {
        if (this.selfPlayer) {
            this.selfPlayer.stats.movement = this.selfPlayer.stats.speed;
        }
    }

    setIceEffect() {
        if (!this.selfPlayer || !this.lobby) return;
        const currentTile = this.lobby?.game.map.find((tile) => tile.player?.name === this.selfPlayer?.name);
        if (!currentTile) return;
        if (currentTile.type === TileTypes.Ice && !this.selfPlayer.isAffectedByIce) {
            this.selfPlayer.stats.attack -= 2;
            this.selfPlayer.stats.defense -= 2;
            this.selfPlayer.isAffectedByIce = true;
        }

        if (currentTile.type !== TileTypes.Ice) {
            this.selfPlayer.isAffectedByIce = false;
        }
    }

    clearData() {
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
            if (this.lobby?.host === player.name) {
                if (this.isDebugMode) {
                    this.isDebugMode = false;
                }
            }
            this.lobby?.game.map.forEach((tile) => {
                if (tile.player?.name === player.name) {
                    delete tile.player;
                    delete tile.object;
                }
            });

            this.numberOfPlayers -= 1;
            if (this.numberOfPlayers === 1) {
                this.dialog.open(PopupDialogComponent, { data: 'Vous etes le dernier joueur dans la partie' });
                this.router.navigate(['/home']);
            }
        });
    }

    private handleUpdateGame() {
        this.socketClientService.on('updateGame', (updatedGame: Lobby) => {
            this.lobby = updatedGame;
            this.numberOfPlayers = updatedGame.players.length;
            this.lobby.game.map.forEach((tile) => {
                if (tile.object?.type === GameItemTypes.StartPoint && !tile.player) {
                    delete tile.object;
                }
            });
        });
    }

    private handleDebugUpdates() {
        this.socketClientService.on('debugModeToggled', (data: { lobbyCode: string; isDebugMode: boolean; message: string }) => {
            this.isDebugMode = data.isDebugMode;
        });
    }

    private canMoveToTile(tile: Tile): boolean {
        return tile.type !== TileTypes.Wall && tile.type !== TileTypes.DoorClosed && !tile.player;
    }
}
