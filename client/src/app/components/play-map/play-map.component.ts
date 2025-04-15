/* eslint-disable @typescript-eslint/no-magic-numbers */ // Pour id d'un item
import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, Input, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TileInfoDialogComponent } from '@app/components/tile-info-dialog/tile-info-dialog.component';
import { ViewOnlyTileComponent } from '@app/components/view-only-tile/view-only-tile.component';
import { SNACK_BAR_DURATION } from '@app/constants/game-lobby-constants';
import { PathTileImage } from '@app/enums/tile-type-path-enum';
import { GameLogService } from '@app/services/game-log.service/game-log.service';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { SocketEvents } from '@common/enums/socket-event';
import { TileTypes } from '@common/enums/tile-type';
import { changePlayerAnimation, FormPlayer } from '@common/interfaces/form-player';
import { Lobby } from '@common/interfaces/lobby';
import { getCostTile, Tile } from '@common/interfaces/tile';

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
    gameLogService = inject(GameLogService);
    private shortestPath: Tile[] = [];
    private inGameService: InGameService = inject(InGameService);
    private socketService: SocketClientService = inject(SocketClientService);
    private dialog: MatDialog = inject(MatDialog);
    private snackBar = inject(MatSnackBar);

    ngOnInit() {
        this.map = this.lobby.game.map;
        this.changeAvatarsToGif();
        this.registerSocketHandlers();
    }

    registerSocketHandlers(): void {
        this.handlePlayerTeleported();
        this.handlePlayerMoved();
        this.handleDoorChanged();
        this.handleAnimationChange();
        this.handleGuestLeft();
    }

    handlePlayerTeleported(): void {
        this.socketService.on(SocketEvents.PlayerTeleported, (fromTo: { from: Tile; to: Tile }) => {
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
    }

    handlePlayerMoved(): void {
        this.socketService.on(SocketEvents.MovePlayerFromTileToTile, (fromTo: { from: Tile; to: Tile }) => {
            const toTile = this.map.find((e) => e.id === fromTo.to.id);
            const fromTile = this.map.find((e) => e.id === fromTo.from.id);
            if (toTile && fromTile?.player) {
                toTile.player = fromTile.player;
                fromTile.player = undefined;
                if (
                    this.inGameService.selfPlayer?.name === this.inGameService.currentActivePlayer.name &&
                    this.inGameService.selfPlayer.stats.movement
                ) {
                    this.inGameService.selfPlayer.stats.movement -= getCostTile(toTile, this.inGameService.selfPlayer);
                    if (!this.inGameService.selfPlayer.stats.movement && !this.isActionAvailable(toTile)) {
                        this.socketService.send(SocketEvents.EndTurnEarly, this.inGameService.lobby?.code);
                    }
                    if (
                        toTile.id === this.inGameService.startPointTile?.id &&
                        this.inGameService.selfPlayer.inventory?.some((item) => item.id === 9)
                    ) {
                        const winnerTeam = this.inGameService.blueTeam.some((p) => p.name === this.inGameService.selfPlayer?.name)
                            ? 'blueTeam'
                            : 'redTeam';
                        this.socketService.send(SocketEvents.GameOverWin, {
                            lobbyCode: this.inGameService.lobby?.code,
                            winnerName: this.inGameService.selfPlayer.name,
                            winningTeam: winnerTeam,
                        });
                    }
                }
            }
            if (this.inGameService.lobby) {
                this.inGameService.lobby.game.map = this.map;
            }
        });
    }

    handleDoorChanged(): void {
        this.socketService.on(SocketEvents.DoorChange, (tile: Tile) => {
            const tileToChange = this.map.find((t) => t.id === tile.id);
            if (tileToChange?.hasObject) return;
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
    }

    handleAnimationChange(): void {
        this.socketService.on(SocketEvents.ChangeAnimation, (infos: { tile: Tile; animation: string }) => {
            const player = this.map.find((t) => t.id === infos.tile.id)?.player;
            if (player) {
                changePlayerAnimation(player, infos.animation);
            }
            if (this.inGameService.lobby) {
                this.inGameService.lobby.game.map = this.map;
            }
        });
    }

    handleGuestLeft(): void {
        this.socketService.on(SocketEvents.GuestLeftGame, ({ player }: { player: FormPlayer }) => {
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

    isActionAvailable(currentTile: Tile): boolean {
        return this.inGameService
            .getAdjacentTiles(currentTile, this.map)
            .some((t) => t.type === TileTypes.DoorClosed || t.type === TileTypes.DoorOpen || t.player || t.type === TileTypes.Ice);
    }

    getIsPlayerAction() {
        return this.inGameService.isInAction;
    }
    getDebugMode() {
        return this.inGameService.isDebugMode;
    }
    // Nous n'avons pas trouvé d'autres moyens
    // eslint-disable-next-line complexity
    onTileClick(tile: Tile): void {
        if (this.isMyTurn) {
            const initialTile = this.map.find((mapTile) => mapTile.player?.name === this.inGameService.selfPlayer?.name);
            if (!this.inGameService.isInAction) {
                if (this.inGameService.isDebugMode) {
                    return;
                }
                if (this.inGameService.getReachableTiles().some((e) => e.id === tile.id)) {
                    let shortestPath: Tile[] = [];
                    if (this.inGameService.selfPlayer) {
                        shortestPath = this.inGameService.findShortestPath(this.inGameService.selfPlayer, tile, this.map);
                    }

                    if (initialTile) {
                        shortestPath.unshift(initialTile);
                    }

                    if (
                        initialTile?.type !== TileTypes.Water &&
                        tile.type === TileTypes.Water &&
                        this.inGameService.selfPlayer?.hasSword &&
                        this.inGameService.selfPlayer
                    ) {
                        this.inGameService.selfPlayer.stats.attack += 2;
                    }

                    if (
                        initialTile?.type === TileTypes.Water &&
                        tile.type !== TileTypes.Water &&
                        this.inGameService.selfPlayer &&
                        this.inGameService.selfPlayer.hasSword
                    ) {
                        this.inGameService.selfPlayer.stats.attack -= 2;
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

                    this.socketService.send(SocketEvents.ValidMovement, {
                        path: shortestPath,
                        lobbyCode: this.lobby.code,
                        player: this.inGameService.selfPlayer,
                    });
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
        this.socketService.off(SocketEvents.PlayerTeleported);
        this.socketService.off(SocketEvents.MovePlayerFromTileToTile);
        this.socketService.off(SocketEvents.DoorChange);
        this.socketService.off(SocketEvents.GuestLeftGame);
    }
    private teleportPlayer(targetTile: Tile) {
        const initialTile = this.map.find((mapTile) => mapTile.player?.name === this.inGameService.selfPlayer?.name);

        if (initialTile && targetTile && !targetTile.player && !targetTile.hasObject) {
            targetTile.player = initialTile.player;
            initialTile.player = undefined;
            const path = [initialTile, targetTile];
            this.socketService.send(SocketEvents.TeleportPlayer, { path, lobbyCode: this.lobby.code });
        }
        if (targetTile.type === TileTypes.Ice && !this.inGameService.selfPlayer?.isAffectedByIce && this.inGameService.selfPlayer) {
            this.inGameService.selfPlayer.stats.attack -= 2;
            this.inGameService.selfPlayer.stats.defense -= 2;
            this.inGameService.selfPlayer.isAffectedByIce = true;
        }

        if (initialTile?.type === TileTypes.Ice && targetTile.type !== TileTypes.Ice && this.inGameService.selfPlayer) {
            this.inGameService.selfPlayer.isAffectedByIce = false;
            this.inGameService.selfPlayer.stats.attack += 2;
            this.inGameService.selfPlayer.stats.defense += 2;
        }
    }
    private doAction(initialTile: Tile, targetTile: Tile) {
        const actionValidTiles = this.inGameService
            .getAdjacentTiles(initialTile, this.map)
            .filter((mapTile) => mapTile.player || mapTile.type === TileTypes.DoorClosed || mapTile.type === TileTypes.DoorOpen);
        if (actionValidTiles.some((e) => e.id === targetTile.id)) {
            if (targetTile.player) {
                if (this.isInSameTeam(targetTile.player)) {
                    this.snackBar.open('Vous ne pouvez pas attaquer un coéquipier.', 'Fermer', { duration: SNACK_BAR_DURATION });
                    return;
                }
                this.socketService.send(SocketEvents.StartBattle, {
                    lobbyCode: this.lobby.code,
                    initialPlayer: initialTile.player,
                    targetPlayer: targetTile.player,
                });
            } else {
                const tileToChange = this.map.find((mapTile) => mapTile.id === targetTile.id);
                if (tileToChange) {
                    this.socketService.send(SocketEvents.ToggleDoor, { lobbyCode: this.lobby.code, tile: tileToChange });
                }
            }
            this.inGameService.remainingActions--;
            if (
                !this.inGameService.selfPlayer?.stats.movement &&
                !this.inGameService.getAdjacentTiles(initialTile, this.map).some((t) => t.type === TileTypes.Ice)
            ) {
                this.socketService.send(SocketEvents.EndTurnEarly, this.inGameService.lobby?.code);
            }
        }
    }

    private changeAvatarsToGif() {
        for (const tile of this.map) {
            if (tile.player) {
                changePlayerAnimation(tile.player, 'idle.gif');
            }
        }
    }

    private isInSameTeam(enemy: FormPlayer): boolean {
        const enemyInBlueTeam = this.inGameService.blueTeam.some((p) => p.name === enemy.name);
        const selfInBlueTeam = this.inGameService.blueTeam.some((p) => p.name === this.inGameService.selfPlayer?.name);
        const enemyInRedTeam = this.inGameService.redTeam.some((p) => p.name === enemy.name);
        const selfInRedTeam = this.inGameService.redTeam.some((p) => p.name === this.inGameService.selfPlayer?.name);

        return (enemyInBlueTeam && selfInBlueTeam) || (enemyInRedTeam && selfInRedTeam);
    }
}
