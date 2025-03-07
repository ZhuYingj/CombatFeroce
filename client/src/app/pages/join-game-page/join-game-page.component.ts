import { Component, inject } from '@angular/core';
import { LobbyService } from '@app/services/lobby-services/lobby.service';

@Component({
  selector: 'app-join-game-page',
  imports: [],
  templateUrl: './join-game-page.component.html',
  styleUrl: './join-game-page.component.scss'
})
export class JoinGamePageComponent {
  lobbyService = inject(LobbyService);
  lobbyCode = "";
  joinLobby() {
    /*.lobbyService.joinLobby(this.lobbyCode).subscribe({
      next: (response) => {
        if (response && response.code) {
          this.lobbyCode = response.code; 
        }
      },
      error: (err) => {
        console.error('Error creating lobby:', err);
      }
    });*/
  }
}
