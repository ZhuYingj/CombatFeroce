import { Component, inject, Input, OnDestroy, OnInit } from '@angular/core';
import { MatGridListModule } from '@angular/material/grid-list';

import { Tile } from '@common/interfaces/tile';
import { Subscription } from 'rxjs';
import { ViewOnlyTileComponent } from '../view-only-tile/view-only-tile.component';
import { Lobby } from '@common/interfaces/lobby';
import { GameService } from '@app/services/game-services/game.service';

@Component({
    selector: 'app-play-map',
    imports: [MatGridListModule, ViewOnlyTileComponent],
    templateUrl: './play-map.component.html',
    styleUrl: './play-map.component.scss',
})
export class PlayMapComponent implements OnInit, OnDestroy {
    @Input() lobby: Lobby;

    gameService: GameService = inject(GameService);

    map: Tile[];

    private mapSubscription: Subscription;

    ngOnInit() {
        this.mapSubscription = this.gameService.getGameById(this.lobby.game.id).subscribe({
            next: (game) => {
                this.map = game.map;
            },
        });
    }

    ngOnDestroy() {
        if (this.mapSubscription) this.mapSubscription.unsubscribe();
    }
}
