import { Component, inject, Input, OnDestroy, OnInit } from '@angular/core';
import { MatGridListModule } from '@angular/material/grid-list';
import { GameService } from '@app/services/game-services/game.service';
import { Tile } from '@common/tile';
import { TileComponent } from '../tile/tile.component';
import { Subscription } from 'rxjs';


@Component({
  selector: 'app-play-map',
  imports: [MatGridListModule, TileComponent],
  templateUrl: './play-map.component.html',
  styleUrl: './play-map.component.scss'
})
export class PlayMapComponent implements OnInit, OnDestroy {
  @Input() mapSize: number;
  @Input() mapId: string;

  gameService: GameService = inject(GameService);
  
  map: Tile[];
 
  private mapSubscription: Subscription;
  
  ngOnInit(){
    this.mapSubscription = this.gameService.getGameById("cf224d89-db0e-44f5-bb4d-8ccd0f23522c").subscribe({
      next: (game)=>{
        this.map = game.map;
      }
    })
  }

  ngOnDestroy(){
    this.mapSubscription.unsubscribe();
  }
}
