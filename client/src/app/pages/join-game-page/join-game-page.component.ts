import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { CharacterFormComponent } from '@app/components/character-form/character-form.component';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { LOBBY_CODE_LENGTH, SNACK_BAR_DURATION } from '@app/constants/game-lobby-constants';
import { GameDataFormService } from '@app/services/game-data-form-services/game-data-form.service';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { LobbyService } from '@app/services/lobby-services/lobby.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { SocketEvents } from '@common/enums/socket-event';
import { NgOtpInputComponent } from 'ng-otp-input';
import { Subscription } from 'rxjs';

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
        this.socketService.on(SocketEvents.HostQuit, (data: { message: string }) => {
            this.snackBar.open(data.message, 'Fermer', { duration: SNACK_BAR_DURATION });
            this.inGameService.clearData();
            this.gameDataFormService.clearStoredData();
            this.router.navigate(['/home']);
        });
        this.codeLobbySubscription = this.lobbyForm.controls['codeLobby'].statusChanges.subscribe(() => {
            const codeLobbyValue = this.lobbyForm.get('codeLobby')?.value;
            this.lobbyCode = this.lobbyForm.controls['codeLobby'].valid && codeLobbyValue ? codeLobbyValue : '';
            if (this.lobbyCode.length === LOBBY_CODE_LENGTH) this.validateLobby();
        });
    }

    validateLobby() {
        this.lobbyService.getLobbyByCode(this.lobbyCode).subscribe({
            next: (response) => {
                this.lobbyValid = true;
                this.lobbyMessageError = '';
                this.inGameService.lobby = response;
                this.socketService.send(SocketEvents.JoinLobbyTemporary, this.lobbyCode);
            },
            error: (err) => {
                this.snackBar.open(err.error.message, 'Fermer', { duration: SNACK_BAR_DURATION, panelClass: ['custom-snackbar'] });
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
                this.socketService.send(SocketEvents.JoinLobby, { player: this.inGameService.selfPlayer, lobbyCode: this.inGameService.lobby.code });
                this.socketService.off(SocketEvents.HostQuit);
                this.gameDataFormService.clearStoredData();
                this.router.navigate(['/lobby']);
            },
            error: (err) => {
                this.snackBar.open(err.error.message + ', réessayer !', 'Fermer', { duration: SNACK_BAR_DURATION, panelClass: ['custom-snackbar'] });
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
        this.socketService.send(SocketEvents.LeaveTemporaryLobby, {
            lobbyCode: this.inGameService.lobby?.code,
            selectedAvatar: this.inGameService.selectedAvatarIndex,
        });
        this.inGameService.clearData();
        this.gameDataFormService.clearStoredData();
        this.socketService.off(SocketEvents.HostQuit);
    }
}
