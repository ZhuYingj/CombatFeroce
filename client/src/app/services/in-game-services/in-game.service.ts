import { inject, Injectable } from '@angular/core';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { GameItemTypes } from '@common/enums/game-item-types';
import { SocketEvents } from '@common/enums/socket-event';
import { TileTypes } from '@common/enums/tile-type';
import { FormPlayer } from '@common/interfaces/form-player';
import { Game } from '@common/interfaces/game';
import { GameItem } from '@common/interfaces/game-item';
import { Lobby } from '@common/interfaces/lobby';
import { Message } from '@common/interfaces/message';
import { getCostTile, Tile } from '@common/interfaces/tile';
import { GameLogService } from '@app/services/game-log.service/game-log.service';
import { ObjectToolbarService } from '@app/services/object-toolbar-services/object-toolbar.service';

@Injectable({
    providedIn: 'root',
})
export class InGameService {
    isDebugMode = false;
    selfPlayer: FormPlayer | null;
    lobby: Lobby | null;
    selectedAvatarIndex: number | null;
    usedAvatars: number[] = [];
    isJoinLobbyPage = false;
    startPointTile: Tile | undefined;

    playerOrder: FormPlayer[] = [];
    currentActivePlayer: FormPlayer;
    inCombatPlayers: FormPlayer[] = [];
    isInAction: boolean = false;
    remainingActions: number = 1;
    activeCombatPlayer: FormPlayer;
    evadeAttemptsRemaining: number = 2;
    numberOfPlayers: number;
    messages: Message[] = [];
    isTyping: boolean = false;
    blueTeam: FormPlayer[] = [];
    redTeam: FormPlayer[] = [];
    flagHolder: string = '';

    private socketClientService = inject(SocketClientService);
    private gameLogService = inject(GameLogService);
    private objectToolbarService = inject(ObjectToolbarService);
    private items: GameItem[] = this.objectToolbarService.items;

    constructor() {
        this.handleUpdateGame();
        this.handleDebugUpdates();
    }

    get isInCombat(): boolean {
        return this.inCombatPlayers.some((player) => player.name === this.selfPlayer?.name);
    }

    transformRandomObjects(game: Game): Tile[] {
        const map = game.map;
        const existingObjects = new Set<number>();
        for (const tile of map) {
            if (tile.hasObject && tile.object && tile.object.type !== GameItemTypes.Random) {
                existingObjects.add(tile.object.id);
            }
        }
        const availableObjects = this.items.filter((item) => item.type !== GameItemTypes.Random && !existingObjects.has(item.id));
        let objectsIndex = 0;
        for (const tile of map) {
            if (tile.object && tile.object.type === GameItemTypes.Random) {
                if (objectsIndex < availableObjects.length) {
                    tile.object = availableObjects[objectsIndex];
                    objectsIndex++;
                }
            }
        }
        return map;
    }

    getStartPointTile() {
        this.startPointTile = this.lobby?.game.map.find((tile) => tile.player?.name === this.selfPlayer?.name);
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
                    if (this.selfPlayer) {
                        const cost = getCostTile(neighbor, this.selfPlayer);
                        const remainingMovement = movementLeft - cost;
                        if (remainingMovement >= 0 && remainingMovement > (visited.get(neighbor.id) ?? -Infinity)) {
                            priorityQueue.push({ tile: neighbor, movementLeft: remainingMovement });
                            visited.set(neighbor.id, remainingMovement);
                        }
                    }
                }
            }
        }
        return reachableTiles;
    }

    getAdjacentTiles(tile: Tile, map: Tile[]): Tile[] {
        const { x, y } = tile.position;
        return map.filter(({ position }) => {
            const dx = Math.abs(position.x - x);
            const dy = Math.abs(position.y - y);
            return (dx === 1 && dy === 0) || (dx === 0 && dy === 1);
        });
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
                if (this.selfPlayer) {
                    const newCost = (costSoFar.get(tile.id) ?? Infinity) + getCostTile(neighbor, this.selfPlayer);
                    if (newCost < (costSoFar.get(neighbor.id) ?? Infinity)) {
                        costSoFar.set(neighbor.id, newCost);
                        cameFrom.set(neighbor.id, tile);
                        priorityQueue.push({ tile: neighbor, cost: newCost });
                    }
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
        if (this.lobby?.host !== this.selfPlayer?.name || this.isTyping === true) return;
        this.socketClientService.send(SocketEvents.ToggleDebugMode, { lobbyCode: this.lobby?.code, isDebugMode: !this.isDebugMode });
    }

    resetPlayerStats(): void {
        this.lobby?.players.forEach((player) => {
            player.stats.battleCount = 0;
            player.stats.defeatCount = 0;
            player.stats.evadeCount = 0;
            player.stats.percentageTilesVisited = 0;
            player.stats.totalDamageDealt = 0;
            player.stats.totalHealthLost = 0;
            player.stats.totalItemsPicked = 0;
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
        this.inCombatPlayers = [];
        this.playerOrder = [];
        this.selfPlayer = null;
        this.messages = [];
        this.remainingActions = 1;
        this.evadeAttemptsRemaining = 2;
        this.blueTeam = [];
        this.redTeam = [];
        this.flagHolder = '';
        this.isInAction = false;
    }

    initializeTurnOrder(): void {
        if (this.lobby) {
            this.playerOrder = [...this.lobby.players];
            this.currentActivePlayer = this.playerOrder[0];
        }
    }

    private handleUpdateGame() {
        this.socketClientService.on(SocketEvents.UpdateGame, (updatedGame: Lobby) => {
            this.lobby = updatedGame;
            this.numberOfPlayers = updatedGame.players.length;
            this.lobby.game.map.forEach((tile) => {
                if (tile.object?.type === GameItemTypes.StartPoint && !tile.player) {
                    delete tile.object;
                    tile.hasObject = false;
                    tile.object = undefined;
                }
            });
        });
    }

    private handleDebugUpdates() {
        this.socketClientService.on(SocketEvents.DebugModeToggled, (data: { lobbyCode: string; isDebugMode: boolean; message: string }) => {
            this.isDebugMode = data.isDebugMode;
            this.gameLogService.addToggledDebugModeEntry(data.isDebugMode);
        });
    }

    private canMoveToTile(tile: Tile): boolean {
        return tile.type !== TileTypes.Wall && tile.type !== TileTypes.DoorClosed && !tile.player;
    }
}
