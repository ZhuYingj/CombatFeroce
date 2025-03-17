import { Component, inject, Input,  OnDestroy, OnInit } from '@angular/core';
import { MatGridListModule } from '@angular/material/grid-list';

import { Tile } from '@common/interfaces/tile';
// import { Subscription } from 'rxjs';
import { ViewOnlyTileComponent } from '../view-only-tile/view-only-tile.component';
import { Lobby } from '@common/interfaces/lobby';
import { InGameService } from '@app/services/in-game-services/in-game.service';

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
    private inGameService:InGameService = inject(InGameService);
        
    ngOnInit() {
        this.map = this.lobby.game.map;
    }
    onTileClick(tile: Tile): void {
        this.inGameService;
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
