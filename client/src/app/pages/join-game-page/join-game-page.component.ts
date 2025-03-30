import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { CharacterFormComponent } from '@app/components/character-form/character-form.component';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { GameDataFormService } from '@app/services/game-data-form-services/game-data-form.service';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { LobbyService } from '@app/services/lobby-services/lobby.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { NgOtpInputComponent } from 'ng-otp-input';
import { Subscription } from 'rxjs';

const snackBarDuration = 3000;
@Component({
    selector: 'app-join-game-page',
    imports: [FormsModule, CharacterFormComponent, HomeButtonComponent, ReactiveFormsModule, NgOtpInputComponent, CommonModule],
    templateUrl: './join-game-page.component.html',
    styleUrl: './join-game-page.component.scss',
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class JoinGamePageComponent implements OnInit, OnDestroy {
    lobbyCode: string = '';
    lobbyMessageError = '';
    lobbyValid = false;
    lobbyForm = new FormGroup({
        codeLobby: new FormControl('', [Validators.required]),
    });
    inGameService = inject(InGameService);
    gameDataFormService = inject(GameDataFormService);
    private codeLobbySubscription: Subscription;
    private socketService = inject(SocketClientService);
    private lobbyService = inject(LobbyService);
    private router = inject(Router);
    private snackBar = inject(MatSnackBar);

    ngOnInit(): void {
        this.inGameService.isJoinLobbyPage = true;
        this.socketService.on('hostQuit', (data: { message: string }) => {
            this.snackBar.open(data.message, 'Fermer', {duration: snackBarDuration});
            this.inGameService.clearData();
            this.gameDataFormService.clearStoredData();
            this.router.navigate(['/home']);
        });
        this.codeLobbySubscription = this.lobbyForm.controls['codeLobby'].statusChanges.subscribe(() => {
            const codeLobbyValue = this.lobbyForm.get('codeLobby')?.value;
            this.lobbyCode = this.lobbyForm.controls['codeLobby'].valid && codeLobbyValue ? codeLobbyValue : '';
            if(this.lobbyCode.length === 4) this.validateLobby();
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
                this.snackBar.open(err.error.message, 'Fermer', {duration: snackBarDuration, panelClass: ['custom-snackbar']});
            },
        });
    }

    joinLobby() {
        if (!this.gameDataFormService.formInfo) return;
        this.lobbyService.joinLobby(this.inGameService.lobby?.code || '', this.gameDataFormService.formInfo).subscribe({
            next: (response) => {
                this.inGameService.lobby = response;
                const updatedPlayer = response.players[response.players.length - 1];
                this.inGameService.selfPlayer = updatedPlayer;
                this.socketService.send('joinLobby', { player: this.inGameService.selfPlayer, lobbyCode: this.inGameService.lobby.code });
                this.socketService.off('hostQuit');
                this.gameDataFormService.clearStoredData();
                this.router.navigate(['/lobby']);
            },
            error: (err) => {
                this.snackBar.open(err.error.message + ", réessayer !", 'Fermer', {duration: snackBarDuration, panelClass: ['custom-snackbar']});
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
