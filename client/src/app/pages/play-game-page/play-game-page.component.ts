import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { PlayMapComponent } from '@app/components/play-map/play-map.component';
import { PlayerInfoComponent } from "../../components/player-info/player-info.component";
import { InventoryComponent } from "../../components/inventory/inventory.component";
import { GameInfoComponent } from "../../components/game-info/game-info.component";
import { PlayerListComponent } from "../../components/player-list/player-list.component";
import { GameService } from '@app/services/game-services/game.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-play-game-component',
  imports: [PlayMapComponent, PlayerInfoComponent, InventoryComponent, GameInfoComponent, PlayerListComponent],
  templateUrl: './play-game-page.component.html',
  styleUrl: './play-game-page.component.scss'
})
export class PlayGamePageComponent implements OnInit, OnDestroy {

  gameService = inject(GameService);
  socketClientService = inject(SocketClientService);

  gameInfo: unknown; // add interface and subscription/socket
  playerInfo: unknown; // add interface and subscription/socket
  timeLeft: number; // add subscription/socket
  playerList: unknown[]; //add interface and subscription/socket
  playerListSubscription: Subscription;
  //handle chat somehow?
  playerChat: unknown;
  ngOnInit(): void {
    
  }

  confirmAction(): void {

  }
  endTurn():void{

  }
  FF():void{
    
  }
  
  ngOnDestroy(): void{
    this.playerListSubscription.unsubscribe();
  }
}
