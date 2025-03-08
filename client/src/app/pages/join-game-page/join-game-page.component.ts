import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { CharacterFormComponent } from '@app/components/character-form/character-form.component';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { PopupDialogComponent } from '@app/components/popup-dialog/popup-dialog.component';
import { GameDataFormService } from '@app/services/game-data-form-services/game-data-form.service';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { LobbyService } from '@app/services/lobby-services/lobby.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';

@Component({
  selector: 'app-join-game-page',
  imports: [FormsModule, CharacterFormComponent, HomeButtonComponent],
  templateUrl: './join-game-page.component.html',
  styleUrl: './join-game-page.component.scss'
})
export class JoinGamePageComponent {
  lobbyCode = "";
  lobbyMessageError = "";
  lobbyValid = false;
  lobbyService = inject(LobbyService);
  inGameService = inject(InGameService);
  gameDataFormService = inject(GameDataFormService);
  readonly dialog = inject(MatDialog);
  readonly socketService = inject(SocketClientService);
  private readonly _router = inject(Router);

  validateLobby() {
    this.lobbyService.getLobbyByCode(this.lobbyCode).subscribe({
     next: (response) => {
       this.lobbyValid = true;
       this.lobbyMessageError = ""; 
       this.inGameService.lobby = response;
       this.inGameService.updateUsedAvatars(response.players);
      this.socketService.send('joinLobbyTemporary', this.lobbyCode);
     },
     error: (err) => {
      this.dialog.open(PopupDialogComponent, { data: err.error.message });
    }
    });
  }
  joinLobby() {
    if(this.gameDataFormService.formInfo) {
      this.lobbyService.joinLobby(this.inGameService.lobby?.code || '', this.gameDataFormService.formInfo!).subscribe({
        next: (response) => {
            this.inGameService.lobby = response;
            if (this.gameDataFormService.formInfo) {
              const updatedPlayer = response.players[response.players.length-1];
              if (updatedPlayer) {
                  this.inGameService.selfPlayer = updatedPlayer;
              } else {
                  this.inGameService.selfPlayer = this.gameDataFormService.formInfo;
              }
              this.socketService.send('joinLobby', {player: this.inGameService.selfPlayer, lobbyCode:this.inGameService.lobby.code});
              this._router.navigate(['/lobby']);
            }
          },
          error: (err) => {
            this.dialog.open(PopupDialogComponent, { data: err.error.message });
          }
        }); 
    }

  }
  leaveLobby() { 
    this.socketService.send('leaveTemporaryLobby',this.inGameService.lobby?.code);
    this.gameDataFormService.clearStoredData();
    this.inGameService.selectedGame = null;
    this.inGameService.selfPlayer = null;
    this.inGameService.lobby = null;
    this.inGameService.selectedPlayer = null; 
    this.inGameService.usedAvatars = [];
    this.lobbyCode = "";
    this.lobbyMessageError = "";
    this.lobbyValid = false;
  }
}
