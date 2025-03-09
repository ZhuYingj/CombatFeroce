import { Component } from '@angular/core';
import { PlayMapComponent } from '@app/components/play-map/play-map.component';
import { PlayerInfoComponent } from "../../components/player-info/player-info.component";
import { InventoryComponent } from "../../components/inventory/inventory.component";
import { GameInfoComponent } from "../../components/game-info/game-info.component";
import { PlayerListComponent } from "../../components/player-list/player-list.component";

@Component({
  selector: 'app-play-game-component',
  imports: [PlayMapComponent, PlayerInfoComponent, InventoryComponent, GameInfoComponent, PlayerListComponent],
  templateUrl: './play-game-page.component.html',
  styleUrl: './play-game-page.component.scss'
})
export class PlayGamePageComponent {

}
