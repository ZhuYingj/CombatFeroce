import { Component, inject, Input, OnInit } from '@angular/core';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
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
  player: FormPlayer;
  readonly inGameService = inject(InGameService);
  private readonly socketService = inject(SocketClientService);

  initialPlayers: FormPlayer[];

  ngOnInit(): void {

    if (this.inGameService.lobby) {
      this.initialPlayers = this.inGameService.playerOrder;
    }

    this.socketService.on('updatePlayerList', (playerList: FormPlayer[]) => {
      if (this.inGameService.lobby) {
          this.inGameService.lobby.players = playerList;
      }
    });
  }

  getPlayerbattlesWon(playerName: string) : number {
    for (const player of this.inGameService.lobby!.players) {
      if (player.name === playerName) {
          return player.stats.battlesWon!;
      }
    }
    return 0;
  }
  

  isOrganizer(player: FormPlayer): boolean {
    return this.lobby.host === player.name;
  }

  isAi(player: FormPlayer): boolean {
    return player.name.includes("AI");
  }

  isDisconnected(player: FormPlayer): boolean {
    return !this.inGameService.lobby!.players.some(p => p.name === player.name);
  }

  ngOnDestroy() {
    this.socketService.off('updatePlayerList');
  }
}
