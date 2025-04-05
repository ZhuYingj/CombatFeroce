import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, Input, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatGridListModule } from '@angular/material/grid-list';
import { TileInfoDialogComponent } from '@app/components/tile-info-dialog/tile-info-dialog.component';
import { ViewOnlyTileComponent } from '@app/components/view-only-tile/view-only-tile.component';
import { PathTileImage } from '@app/enums/tile-type-path-enum';
import { GameLogService } from '@app/services/game-log.service/game-log.service';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { TileTypes } from '@common/enums/tile-type';
import { changePlayerAnimation, FormPlayer } from '@common/interfaces/form-player';
import { Lobby } from '@common/interfaces/lobby';
import { getCostTile, Tile } from '@common/interfaces/tile';
import { ViewOnlyTileComponent } from '@app/components/view-only-tile/view-only-tile.component';
import { TileTypes } from '@common/enums/tile-type';
import { TileInfoDialogComponent } from '@app/components/tile-info-dialog/tile-info-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { PathTileImage } from '@app/enums/tile-type-path-enum';
import { changePlayerAnimation, FormPlayer } from '@common/interfaces/form-player';
import { GameLogService } from '@app/services/game-log.service/game-log.service';

@Component({
    selector: 'app-play-map',
    imports: [MatGridListModule, ViewOnlyTileComponent],
    templateUrl: './play-map.component.html',
    styleUrls: ['./play-map.component.scss'],
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class PlayMapComponent implements OnInit, OnDestroy {
    @Input() lobby: Lobby;
    @Input() validTiles: Tile[];
    @Input() isMyTurn: boolean;
    map: Tile[];
    shortestPath: Tile[] = [];
    private inGameService: InGameService = inject(InGameService);
    private socketService: SocketClientService = inject(SocketClientService);
    private dialog: MatDialog = inject(MatDialog);
    gameLogService = inject(GameLogService);


    ngOnInit() {
        this.map = this.lobby.game.map;
        this.changeAvatarsToGif();
        this.socketService.on('playerTeleported', (fromTo: { from: Tile; to: Tile }) => {
            const toTile = this.map.find((e) => e.id === fromTo.to.id);
            const fromTile = this.map.find((e) => e.id === fromTo.from.id);

            if (toTile && fromTile?.player) {
                toTile.player = fromTile.player;
                fromTile.player = undefined;
            }

            if (this.inGameService.lobby) {
                this.inGameService.lobby.game.map = this.map;
            }
        });

        this.socketService.on('movePlayerFromTileToTile', (fromTo: { from: Tile; to: Tile }) => {
            const toTile = this.map.find((e) => e.id === fromTo.to.id);
            const fromTile = this.map.find((e) => e.id === fromTo.from.id);
            if (toTile && fromTile?.player) {
                toTile.player = fromTile.player;
                fromTile.player = undefined;
                if (
                    this.inGameService.selfPlayer?.name === this.inGameService.currentActivePlayer.name &&
                    this.inGameService.selfPlayer.stats.movement
                ) {
                    this.inGameService.selfPlayer.stats.movement -= getCostTile(toTile);
                    if (!this.inGameService.selfPlayer.stats.movement && !this.isActionAvailable(toTile)) {
                        this.socketService.send('endTurnEarly', this.inGameService.lobby?.code);
                    }
                }
            }
            if (this.inGameService.lobby) {
                this.inGameService.lobby.game.map = this.map;
            }
        });

        this.socketService.on('doorChange', (tile: Tile) => {
            const tileToChange = this.map.find((t) => t.id === tile.id);
            if (tileToChange) {
                if (tileToChange.type === TileTypes.DoorClosed) {
                    tileToChange.type = TileTypes.DoorOpen;
                    tileToChange.image = PathTileImage.OpenedDoor;
                    this.gameLogService.addToggledDoorEntry(true);
                } else if (tileToChange.type === TileTypes.DoorOpen) {
                    tileToChange.type = TileTypes.DoorClosed;
                    tileToChange.image = PathTileImage.ClosedDoor;
                    this.gameLogService.addToggledDoorEntry(false);

                }
            }
            this.inGameService.isInAction = false;
            if (this.inGameService.lobby) {
                this.inGameService.lobby.game.map = this.map;
            }
        });
        this.socketService.on('changeAnimation', (infos: {tile: Tile, animation: string}) => {
            const player = this.map.find((t)=> t.id === infos.tile.id)?.player;
            if (player){
                changePlayerAnimation(player, infos.animation);
            }
            if (this.inGameService.lobby) {
                this.inGameService.lobby.game.map = this.map;
            }
        });

        this.socketService.on('guestLeftGame', ({ player }: { player: FormPlayer }) => {
            if (!this.inGameService.lobby) return;
            const currentPlayerTile = this.map.find((t) => t.player?.name === player.name);
            if (currentPlayerTile) {
                currentPlayerTile.player = undefined;
            }
            const startPoint = this.map.find((t) => t.id === player?.startPointTileId);
            if (startPoint) {
                startPoint.object = undefined;
                startPoint.hasObject = false;
            }
            this.inGameService.lobby.game.map = this.map;
        });
    }

    isActionAvailable(currentTile: Tile) : boolean {
        return this.inGameService.getAdjacentTiles(currentTile, this.map)
        .some((t) => t.type === TileTypes.DoorClosed || t.type === TileTypes.DoorOpen || t.player || t.type === TileTypes.Ice)
    }

    getisPlayerAction() {
        return this.inGameService.isInAction;
    }
    getDebugMode() {
        return this.inGameService.isDebugMode;
    }

    onTileClick(tile: Tile): void {
        if (this.inGameService.isDebugMode) return;
        if (this.isMyTurn) {
            const initialTile = this.map.find((mapTile) => mapTile.player?.name === this.inGameService.selfPlayer?.name);
            if (!this.inGameService.isInAction) {
                if (this.inGameService.getReachableTiles().some((e) => e.id === tile.id)) {
                    let shortestPath: Tile[] = [];
                    if (this.inGameService.selfPlayer) {
                        shortestPath = this.inGameService.findShortestPath(this.inGameService.selfPlayer, tile, this.map);
                    }

                    if (initialTile) {
                        shortestPath.unshift(initialTile);
                    }

                    if (tile.type === TileTypes.Ice && !this.inGameService.selfPlayer?.isAffectedByIce && this.inGameService.selfPlayer) {
                        this.inGameService.selfPlayer.stats.attack -= 2;
                        this.inGameService.selfPlayer.stats.defense -= 2;
                        this.inGameService.selfPlayer.isAffectedByIce = true;
                    }

                    if (initialTile?.type === TileTypes.Ice && tile.type !== TileTypes.Ice && this.inGameService.selfPlayer) {
                        this.inGameService.selfPlayer.isAffectedByIce = false;
                        this.inGameService.selfPlayer.stats.attack += 2;
                        this.inGameService.selfPlayer.stats.defense += 2;
                    }

                    this.socketService.send('validMovement', { path: shortestPath, lobbyCode: this.lobby.code, player: this.inGameService.selfPlayer });
                }
            } else {
                if (initialTile && this.inGameService.remainingActions > 0) {
                    this.doAction(initialTile, tile);
                }
            }
        }
    }

    onRightClick(tile: Tile) {
        if (this.inGameService.isDebugMode) {
            if (this.isMyTurn) {
                if (
                    tile.type !== TileTypes.Wall &&
                    tile.type !== TileTypes.DoorOpen &&
                    tile.type !== TileTypes.DoorClosed &&
                    !tile.player &&
                    !tile.hasObject
                ) {
                    this.teleportPlayer(tile);
                }
            }
        } else {
            this.dialog.open(TileInfoDialogComponent, { data: tile });
        }
    }

    onTileHover(tile: Tile): void {
        if (this.inGameService.selfPlayer) {
            this.shortestPath = this.inGameService.findShortestPath(this.inGameService.selfPlayer, tile, this.map);
        }
    }

    isValidMovement(tile: Tile): boolean {
        return this.validTiles.some((e) => e.id === tile.id);
    }
    isShortestPath(tile: Tile): boolean {
        return this.shortestPath.includes(tile);
    }
    clearPath(): void {
        this.shortestPath = [];
    }

    ngOnDestroy() {
        this.socketService.off('playerTeleported');
        this.socketService.off('movePlayerFromTileToTile');
        this.socketService.off('doorChange');
    }
    private teleportPlayer(targetTile: Tile) {
        const initialTile = this.map.find((mapTile) => mapTile.player?.name === this.inGameService.selfPlayer?.name);

        if (initialTile && targetTile && !targetTile.player && !targetTile.hasObject) {
            targetTile.player = initialTile.player;
            initialTile.player = undefined;
            const path = [initialTile, targetTile];
            this.socketService.send('teleportPlayer', { path, lobbyCode: this.lobby.code });
        }
    }
    private doAction(initialTile: Tile, targetTile: Tile) {
        const actionValidTiles = this.inGameService
            .getAdjacentTiles(initialTile, this.map)
            .filter((mapTile) => mapTile.player || mapTile.type === TileTypes.DoorClosed || mapTile.type === TileTypes.DoorOpen);
        if (actionValidTiles.some((e) => e.id === targetTile.id)) {
            if (targetTile.player) {
                this.socketService.send('startBattle', {
                    lobbyCode: this.lobby.code,
                    initialPlayer: initialTile.player,
                    targetPlayer: targetTile.player,
                });
            } else {
                const tileToChange = this.map.find((mapTile) => mapTile.id === targetTile.id);
                if (tileToChange) {
                    this.socketService.send('toggleDoor', { lobbyCode: this.lobby.code, tile: tileToChange });
                }
            }
            this.inGameService.remainingActions--;
            if (!this.inGameService.selfPlayer?.stats.movement && !this.inGameService.getAdjacentTiles(initialTile, this.map)
                .some((t) => t.type === TileTypes.Ice)) {
                this.socketService.send('endTurnEarly', this.inGameService.lobby?.code);
            }
        }
    }

    private changeAvatarsToGif(){
        for (const tile of this.map){
            if (tile.player){
                changePlayerAnimation(tile.player, 'idle.gif');
            }
        }
    }
}
