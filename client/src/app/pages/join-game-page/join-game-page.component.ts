import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { FORM_PLAYER_MOCK } from '@app/constants/form-player-constants';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { LobbyService } from '@app/services/lobby-services/lobby.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';

@Component({
  selector: 'app-join-game-page',
  imports: [FormsModule],
  templateUrl: './join-game-page.component.html',
  styleUrl: './join-game-page.component.scss'
})
export class JoinGamePageComponent {
  isLocked: boolean;
  lobbyCode = "";
  playerName = "";
  lobbyMessageError = "";
  lobbyService = inject(LobbyService);
  readonly socketService = inject(SocketClientService);
  private inGameService = inject(InGameService);
  private readonly _router = inject(Router);

  joinLobby() {
    this.lobbyService.joinLobby(this.lobbyCode, FORM_PLAYER_MOCK).subscribe({
        next: (response) => {
            this.inGameService.lobby = response;
            this.inGameService.lobbyCode = response.code;
            this.inGameService.selfPlayer = FORM_PLAYER_MOCK;
            this.socketService.send('joinLobby', {player: this.inGameService.selfPlayer, lobbyCode:this.lobbyCode});
            this._router.navigate(['/lobby']);
        },
        error: (err) => {
            this.lobbyMessageError = err.error.message;
        }
    });
  }
}
