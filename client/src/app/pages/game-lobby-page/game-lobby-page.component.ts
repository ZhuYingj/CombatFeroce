import { NgClass } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { ChatBoxComponent } from '@app/components/chat-box/chat-box.component';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { PopupDialogComponent } from '@app/components/popup-dialog/popup-dialog.component';
import { AppMaterialModule } from '@app/modules/material.module';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { LobbyService } from '@app/services/lobby-services/lobby.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { AVATARS } from '@common/constants/form-player-constants';
import { FormPlayer } from '@common/interfaces/form-player';

const snackBarDuration = 3000;
@Component({
    selector: 'app-game-lobby-page',
    imports: [HomeButtonComponent, AppMaterialModule, NgClass, ChatBoxComponent],
    templateUrl: './game-lobby-page.component.html',
    styleUrl: './game-lobby-page.component.scss',
})
export class GameLobbyPageComponent implements OnInit, OnDestroy {
    isHost: boolean = true;
    selectedPlayer: FormPlayer | null = null;
    inGameService = inject(InGameService);
    private dialog = inject(MatDialog);
    private lobbyService = inject(LobbyService);
    private socketService = inject(SocketClientService);
    private router = inject(Router);
    private snackBar = inject(MatSnackBar);

    ngOnInit() {
        this.isHost = this.inGameService.lobby?.host === this.inGameService.selfPlayer?.name;
        this.socketService.on('updatePlayerList', (playerList: FormPlayer[]) => {
            if (this.inGameService.lobby) {
                this.inGameService.lobby.players = playerList;
                this.lobbyService.getLobbyAccesibility(this.inGameService.lobby.code).subscribe({
                    next: (response) => {
                        if (this.inGameService.lobby) this.inGameService.lobby.isLocked = response;
                    },
                });
            }
        });

        this.socketService.on('kickedFromLobby', (data: { message: string }) => {
            this.handleLobbyExit(data.message);
        });

        this.socketService.on('hostQuit', (data: { message: string }) => {
            if (!this.isHost) this.handleLobbyExit(data.message);
        });

        this.socketService.on('navigateToPlayScreen', () => {
            this.router.navigate(['/play']);
        });

        this.socketService.on('lobbyAccess', () => {
            if(this.inGameService.lobby) {
                if(!this.isHost) this.inGameService.lobby.isLocked = !this.inGameService.lobby.isLocked;
            }
        });

        this.socketService.on('avatarListUpdated', (usedAvatars: number[]) => {
            this.inGameService.usedAvatars = [...usedAvatars];
        });
    }

    toggleLock() {
        if (this.inGameService.lobby?.players.length !== this.inGameService.lobby?.maxPlayers && this.inGameService.lobby?.code && this.isHost) {
            this.lobbyService.updateLobbyAccesibility(this.inGameService.lobby?.code, { isLocked: !this.inGameService.lobby?.isLocked }).subscribe({
                next: () => {
                    if (this.inGameService.lobby) {
                        this.inGameService.lobby.isLocked = !this.inGameService.lobby.isLocked;
                        this.socketService.send('accesibilityChanged', this.inGameService.lobby.code);
                    }
                },
                error: (err) => {
                    this.dialog.open(PopupDialogComponent, { data: err.error.message });
                },
            });
        }
    }

    kickPlayer() {
        if (this.selectedPlayer && this.inGameService.lobby?.code) {
            this.lobbyService.kickPlayer(this.inGameService.lobby?.code, this.selectedPlayer).subscribe({
                next: (response) => {
                    this.inGameService.lobby = response;
                    this.socketService.send('kickPlayer', { player: this.selectedPlayer, lobbyCode: this.inGameService.lobby?.code });
                    this.selectedPlayer = null;
                },
                error: (err) => {
                    this.dialog.open(PopupDialogComponent, { data: err.error.message });
                },
            });
        }
    }

    deleteLobby() {
        if (this.isHost) {
            this.socketService.send('hostQuit', this.inGameService.lobby?.code);
            if (this.inGameService.lobby)
                this.lobbyService.deleteLobby(this.inGameService.lobby?.code).subscribe({
                    next: () => {
                        this.inGameService.clearData();
                    },
                    error: (err) => {
                        this.dialog.open(PopupDialogComponent, { data: err.error.message });
                    },
                });
        } else {
            if (this.inGameService.selfPlayer && this.inGameService.lobby?.code)
                this.lobbyService.kickPlayer(this.inGameService.lobby?.code, this.inGameService.selfPlayer).subscribe({
                    next: () => {
                        this.socketService.send('guestLeaveLobby', { player: this.inGameService.selfPlayer, lobbyCode: this.inGameService.lobby?.code });
                        this.inGameService.clearData();
                    },
                    error: (err) => {
                        this.dialog.open(PopupDialogComponent, { data: err.error.message });
                    },
                });
        }
    }

    addVirtualPlayer() {
        if (this.inGameService.lobby) {
            this.lobbyService.addVirtualPlayer(this.inGameService.lobby.code, this.usedAvatars).subscribe({
                next: (response) => {
                    this.inGameService.lobby = response;
                    const lastPlayerAvatar = response.players[response.players.length - 1].imageAvatarUrl;
                    const avatarIndex = AVATARS.indexOf(lastPlayerAvatar);
                    if (avatarIndex !== -1) this.usedAvatars.push(avatarIndex);
                    this.socketService.send('virtualPlayerAdded', { lobbyCode: response.code, players: response.players});
                },
            });
        }
    }

    ngOnDestroy() {
        this.socketService.off('updatePlayerList');
        this.socketService.off('kickedFromLobby');
        this.socketService.off('hostQuit');
        this.socketService.off('navigateToPlayScreen');
        this.socketService.off('lobbyAccess');
        this.socketService.off('avatarListUpdated');
    }

    startGame() {
        this.socketService.send('hostStartsGame', this.inGameService.lobby);
        this.router.navigate(['/play']);
        this.socketService.send('getPlayerOrder', this.inGameService.lobby);
        this.socketService.send('countdownStart', this.inGameService.lobby?.code);
    }

    get usedAvatars() {
        return this.inGameService.usedAvatars;
    }

    private handleLobbyExit(message: string) {
        this.snackBar.open(message, 'Fermer', {duration: snackBarDuration});
        this.inGameService.clearData();
        this.router.navigate(['/home']);
    }
}
