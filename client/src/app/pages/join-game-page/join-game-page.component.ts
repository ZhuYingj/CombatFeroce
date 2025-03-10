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

    constructor() {
        this.inGameService.isJoinLobbyPage = true;
        this.socketService.on('hostQuit', (data: { message: string }) => {
            this.dialog.open(PopupDialogComponent, { data: data.message });
            this.inGameService.clearData();
            this._router.navigate(['/home']);
        });
    }

    validateLobby() {
        this.lobbyService.getLobbyByCode(this.lobbyCode).subscribe({
          next: (response) => {
              this.lobbyValid = true;
              this.lobbyMessageError = ""; 
              this.inGameService.lobby = response;
              this.socketService.send('joinLobbyTemporary', this.lobbyCode);
          },
          error: (err) => {
              this.dialog.open(PopupDialogComponent, { data: err.error.message });
          }
        });
    }

    joinLobby() {
      if(!this.gameDataFormService.formInfo) return;
      this.lobbyService.joinLobby(this.inGameService.lobby?.code || '', this.gameDataFormService.formInfo!).subscribe({
          next: (response) => {
            this.inGameService.lobby = response;
            const updatedPlayer = response.players[response.players.length-1];
            this.inGameService.selfPlayer = updatedPlayer ? updatedPlayer : this.gameDataFormService.formInfo;
            this.socketService.send('joinLobby', {player: this.inGameService.selfPlayer, lobbyCode:this.inGameService.lobby.code});
            this.socketService.getSocket().off('hostQuit');
            this._router.navigate(['/lobby']);
          },
          error: (err) => {
              this.dialog.open(PopupDialogComponent, { data: err.error.message });
          }
        }); 
    }

    leaveLobby() { 
        this.lobbyCode = "";
        this.lobbyMessageError = "";
        this.lobbyValid = false;
        this.socketService.send('leaveTemporaryLobby', {lobbyCode:this.inGameService.lobby?.code, selectedAvatar: this.inGameService.selectedAvatarIndex});
        this.inGameService.clearData();
        this.gameDataFormService.clearStoredData();
        this.socketService.getSocket().off('hostQuit');
    }
}
