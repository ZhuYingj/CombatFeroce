import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LobbyService } from '@app/services/lobby-services/lobby.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';

@Component({
  selector: 'app-join-game-page',
  imports: [FormsModule],
  templateUrl: './join-game-page.component.html',
  styleUrl: './join-game-page.component.scss'
})
export class JoinGamePageComponent {
  readonly socketService = inject(SocketClientService);
  lobbyService = inject(LobbyService);
  isLocked: boolean;
  lobbyCode = "";
  playerName = "";
  lobbyIsFullMessage = "";
  noLobbyExistsMessage = "";

  joinLobby() {
     this.lobbyService.getLobbyByCode(this.lobbyCode).subscribe({
      next: (response) => {
  
      }
  //     next: (response) => {
  //       this.noLobbyExistsMessage = "";
  //       this.lobbyIsFullMessage = "";
  //       if(response.players.length === 5) {
  //         this.lobbyIsFullMessage = "Lobby is full";
  //         return;
  //       }
  //       if (!response.isLocked) {
  //         this.lobbyCode = response.code;
  //         this.isLocked = false;
  //         this.socketService.send('joinLobby', {
  //           player: FORM_PLAYER_MOCK,
  //           lobbyCode: this.lobbyCode
  //         });
  //       } else {
  //         this.isLocked = true;
  //       }
  //     },
  //     error: (err) => {
  //       this.noLobbyExistsMessage = err;
  //     }
  //   });
   });
  }
}
