import { Component, inject, Input,  OnDestroy, OnInit } from '@angular/core';
import { MatGridListModule } from '@angular/material/grid-list';

import { Tile } from '@common/interfaces/tile';
// import { Subscription } from 'rxjs';
import { ViewOnlyTileComponent } from '../view-only-tile/view-only-tile.component';
import { Lobby } from '@common/interfaces/lobby';
import { GameService } from '@app/services/game-services/game.service';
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
    gameService: GameService = inject(GameService);
    private inGameService:InGameService = inject(InGameService);
    

    ngOnInit() {
        this.map = this.lobby.game.map;
    }
    onTileClick(tile: Tile): void {
        this.inGameService;
    }

    isValidMovement(tile:Tile):boolean{
        return this.validTiles.some((e) => e.id === tile.id);
    }

    ngOnDestroy() {}

}
