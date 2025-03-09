import { Component, inject, Input } from '@angular/core';
import { MatGridListModule } from '@angular/material/grid-list';
import { GameService } from '@app/services/game-services/game.service';
import { Tile } from '@common/tile';
import { TileComponent } from '../tile/tile.component';


@Component({
  selector: 'app-play-map',
  imports: [MatGridListModule, TileComponent],
  templateUrl: './play-map.component.html',
  styleUrl: './play-map.component.scss'
})
export class PlayMapComponent {
  @Input() mapSize: number;
  @Input() mapId: string;

  gameService: GameService = inject(GameService);
  
  map: Tile[];
 
  ngOnInit(){
    
  }
}
