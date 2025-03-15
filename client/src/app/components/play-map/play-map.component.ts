import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { MatGridListModule } from '@angular/material/grid-list';
// import { GameService } from '@app/services/game-services/game.service';
import { Tile } from '@common/interfaces/tile';
// import { Subscription } from 'rxjs';
import { ViewOnlyTileComponent } from '../view-only-tile/view-only-tile.component';

@Component({
    selector: 'app-play-map',
    imports: [MatGridListModule, ViewOnlyTileComponent],
    templateUrl: './play-map.component.html',
    styleUrl: './play-map.component.scss',
})
export class PlayMapComponent implements OnInit, OnDestroy {
    @Input() mapSize: number;
    @Input() mapId: string;

    // gameService: GameService = inject(GameService);

    map: Tile[];

    // private mapSubscription: Subscription;

    ngOnInit() {
        // this.mapSubscription = this.gameService.getGameById(this.mapId).subscribe({
        //   next: (game)=>{
        //     this.map = game.map;
        //   }
        // })
    }

    ngOnDestroy() {
        // if (this.mapSubscription)
        //   this.mapSubscription.unsubscribe();
    }
}
