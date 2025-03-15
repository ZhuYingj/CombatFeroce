import { Component, inject, Input, OnInit } from '@angular/core';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { FormPlayer } from '@common/interfaces/form-player';
import { Lobby } from '@common/interfaces/lobby';

@Component({
    selector: 'app-player-list',
    imports: [],
    templateUrl: './player-list.component.html',
    styleUrl: './player-list.component.scss',
})
export class PlayerListComponent implements OnInit{
  @Input() lobby: Lobby;
  @Input() player: FormPlayer;
  readonly inGameService = inject(InGameService);
  

  playerList: FormPlayer[] = [];

  ngOnInit(): void {
    this.initializePlayerList();
  }

  initializePlayerList(): void {
    this.playerList = [...this.inGameService.lobby!.players].sort();
    //sort((a, b) => a.turnOrder - b.turnOrder)
  }

  isOrganizer(player: FormPlayer): boolean {
    return this.lobby.host === player.name;
  }

}
