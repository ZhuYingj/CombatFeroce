import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router } from '@angular/router';
import { CharacterFormComponent } from '@app/components/character-form/character-form.component';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { PopupDialogComponent } from '@app/components/popup-dialog/popup-dialog.component';
import { GameDataFormService } from '@app/services/game-data-form-services/game-data-form.service';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { LobbyService } from '@app/services/lobby-services/lobby.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-join-game-page',
    imports: [FormsModule, CharacterFormComponent, HomeButtonComponent, ReactiveFormsModule, MatFormFieldModule, MatInputModule],
    templateUrl: './join-game-page.component.html',
    styleUrl: './join-game-page.component.scss',
})
export class JoinGamePageComponent implements OnInit, OnDestroy{
    lobbyCode = "";
    lobbyMessageError = "";
    lobbyValid = false;
    lobbyForm = new FormGroup({
        codeLobby : new FormControl('', [Validators.required, Validators.pattern(/^[^/\s]+$/)]),
    });
    inGameService = inject(InGameService);
    gameDataFormService = inject(GameDataFormService);
    private codeLobbySubscription: Subscription;
    private readonly socketService = inject(SocketClientService);
    private readonly dialog = inject(MatDialog);
    private readonly lobbyService = inject(LobbyService);
    private readonly _router = inject(Router);

    ngOnInit(): void {
        this.inGameService.isJoinLobbyPage = true;
        this.socketService.on('hostQuit', (data: { message: string }) => {
            this.dialog.open(PopupDialogComponent, { data: data.message });
            this.inGameService.clearData();
            this._router.navigate(['/home']);
        });
        this.codeLobbySubscription = this.lobbyForm.controls['codeLobby'].statusChanges.subscribe(() => {
            this.lobbyCode = this.lobbyForm.controls['codeLobby'].valid ? this.lobbyForm.get('codeLobby')?.value ?? '' :  '';
        });
    }

    validateLobby() {
        this.lobbyService.getLobbyByCode(this.lobbyCode).subscribe({
            next: (response) => {
                this.lobbyValid = true;
                this.lobbyMessageError = '';
                this.inGameService.lobby = response;
                this.socketService.send('joinLobbyTemporary', this.lobbyCode);
            },
            error: (err) => {
                this.dialog.open(PopupDialogComponent, { data: err.error.message });
            },
        });
    }

    joinLobby() {
        if (!this.gameDataFormService.formInfo) return;
        this.lobbyService.joinLobby(this.inGameService.lobby?.code || '', this.gameDataFormService.formInfo!).subscribe({
            next: (response) => {
                this.inGameService.lobby = response;
                const updatedPlayer = response.players[response.players.length - 1];
                this.inGameService.selfPlayer = updatedPlayer;
                this.socketService.send('joinLobby', { player: this.inGameService.selfPlayer, lobbyCode: this.inGameService.lobby.code });
                this.socketService.off('hostQuit');
                this._router.navigate(['/lobby']);
            },
            error: (err) => {
                this.dialog.open(PopupDialogComponent, { data: err.error.message });
            },
        });
    }

    ngOnDestroy() {
        this.codeLobbySubscription.unsubscribe();
    }

    leaveLobby() {
        this.lobbyCode = '';
        this.lobbyMessageError = '';
        this.lobbyValid = false;
        this.socketService.send('leaveTemporaryLobby', {
            lobbyCode: this.inGameService.lobby?.code,
            selectedAvatar: this.inGameService.selectedAvatarIndex,
        });
        this.inGameService.clearData();
        this.gameDataFormService.clearStoredData();
        this.socketService.off('hostQuit');
    }
}
