import { Component, inject, Input, OnDestroy, OnInit } from '@angular/core';
import { MatGridListModule } from '@angular/material/grid-list';

import { InGameService } from '@app/services/in-game-services/in-game.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { Lobby } from '@common/interfaces/lobby';
import { getCostTile, Tile } from '@common/interfaces/tile';
import { ViewOnlyTileComponent } from '../view-only-tile/view-only-tile.component';
import { TileTypes } from '@common/enums/tile-type';
import { TileInfoDialogComponent } from '../tile-info-dialog/tile-info-dialog.component';
import { MatDialog } from '@angular/material/dialog';

@Component({
    selector: 'app-play-map',
    imports: [MatGridListModule, ViewOnlyTileComponent],
    templateUrl: './play-map.component.html',
    styleUrl: './play-map.component.scss',
})
export class PlayMapComponent implements OnInit, OnDestroy {
    @Input() lobby: Lobby;
    @Input() map: Tile[];

    @Input() validTiles: Tile[];
    @Input() isMyTurn: boolean;
    shortestPath: Tile[] = [];
    private inGameService: InGameService = inject(InGameService);
    private socketService: SocketClientService = inject(SocketClientService);
    private dialog: MatDialog = inject(MatDialog);
    
    ngOnInit() {
        this.map = this.lobby.game.map;
        this.socketService.on('playerTeleported', (fromTo: { from: Tile; to: Tile }) => {
            const toTile = this.map.find((e)=>e.id === fromTo.to.id);
            const fromTile = this.map.find((e)=>e.id === fromTo.from.id);
    
            if (toTile && fromTile?.player) {
                toTile.player = fromTile.player;
                fromTile.player = undefined;
            }
    
            if (this.inGameService.lobby) {
                this.inGameService.lobby.game.map = this.map;
            }
        });
       
        this.socketService.on('movePlayerFromTileToTile', (fromTo:{from: Tile, to: Tile})=>{
            const toTile = this.map.find((e)=>e.id === fromTo.to.id);
            const fromTile = this.map.find((e)=>e.id === fromTo.from.id);
            console.log('from ', fromTile?.id, 'to ', toTile?.id);
            if (toTile && fromTile?.player){
                toTile.player = fromTile.player;
                fromTile.player = undefined;
                if(this.inGameService.selfPlayer?.name === this.inGameService.currentActivePlayer.name && this.inGameService.selfPlayer.stats.movement){
                    this.inGameService.selfPlayer.stats.movement -= getCostTile(toTile);
                }
                
            }
            if (this.inGameService.lobby){
                this.inGameService.lobby.game.map = this.map;
            }
        });

    }

    private teleportPlayer(targetTile:Tile){
        const initialTile = this.map.find((mapTile)=>mapTile.player?.name === this.inGameService.selfPlayer?.name);
    
        if (initialTile && targetTile && !targetTile.player &&!targetTile.hasObject) {
            targetTile.player = initialTile.player;
            initialTile.player = undefined;
            const path=[initialTile,targetTile];
            this.socketService.send('teleportPlayer',  {path: path, lobbyCode: this.lobby.code});
        }
    }
   

    onRightClick(tile:Tile){
        if (this.inGameService.isDebugMode) {
            if (this.isMyTurn){
                if (tile.type === TileTypes.GENERIC && !tile.player && !tile.hasObject) {  
                    this.teleportPlayer(tile);
                }
            }
        } else {
            this.dialog.open(TileInfoDialogComponent, { data: tile });
        }
    }
  
    onTileClick(tile: Tile): void {
    
        if (this.inGameService.getReachableTiles().some((e)=>e.id === tile.id)){
            const shortestPath = this.inGameService.findShortestPath(this.inGameService.selfPlayer!, tile, this.map);
            const initialTile = this.map.find((mapTile)=>mapTile.player?.name === this.inGameService.selfPlayer?.name);
            if (initialTile){
                shortestPath.unshift(initialTile);
            }

            this.socketService.send('validMovement', {path: shortestPath, lobbyCode: this.lobby.code});
        }
    }
    onTileHover(tile: Tile): void {
        this.shortestPath = this.inGameService.findShortestPath(this.inGameService.selfPlayer!, tile, this.map);
    }

    isValidMovement(tile:Tile):boolean{
        return this.validTiles.some((e) => e.id === tile.id);
    }
    isShortestPath(tile: Tile): boolean {
        return this.shortestPath.includes(tile);
    }
    clearPath(): void {
        this.shortestPath = [];
    }
    ngOnDestroy() {}
}
