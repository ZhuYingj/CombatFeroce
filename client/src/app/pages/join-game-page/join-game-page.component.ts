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
  lobbyCode = "";
  isLocked: boolean;

  joinLobby() {
    this.lobbyService.getLobbyByCode(this.lobbyCode).subscribe({
      next: (response) => {
        if (!response.isLocked) {
          this.lobbyCode = response.code;
          this.isLocked = false;
        } else {
          this.isLocked = true;
        }
      },
      error: (err) => {
        console.error('Error creating lobby:', err);
      }
    });
  }

  
}
