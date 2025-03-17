import { Component, inject, Input, OnChanges, OnDestroy, OnInit } from '@angular/core';
import { MatGridListModule } from '@angular/material/grid-list';

import { Tile } from '@common/interfaces/tile';
// import { Subscription } from 'rxjs';
import { ViewOnlyTileComponent } from '../view-only-tile/view-only-tile.component';
import { Lobby } from '@common/interfaces/lobby';
import { GameService } from '@app/services/game-services/game.service';

@Component({
    selector: 'app-play-map',
    imports: [MatGridListModule, ViewOnlyTileComponent],
    templateUrl: './play-map.component.html',
    styleUrl: './play-map.component.scss',
})
export class PlayMapComponent implements OnInit, OnDestroy, OnChanges {
    @Input() lobby: Lobby;
    @Input() map: Tile[];
    gameService: GameService = inject(GameService);

    ngOnInit() {
        this.map = this.lobby.game.map;
    }

    ngOnChanges() {
        this.map = this.lobby.game.map;
    }

    ngOnDestroy() {
    }
}
