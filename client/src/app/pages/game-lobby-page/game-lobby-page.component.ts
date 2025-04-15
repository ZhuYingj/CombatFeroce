import { NgClass } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { MatOptionModule } from '@angular/material/core';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { ChatBoxComponent } from '@app/components/chat-box/chat-box.component';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { PopupDialogComponent } from '@app/components/popup-dialog/popup-dialog.component';
import { SNACK_BAR_DURATION } from '@app/constants/game-lobby-constants';
import { AppMaterialModule } from '@app/modules/material.module';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { LobbyService } from '@app/services/lobby-services/lobby.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { AVATARS } from '@common/constants/form-player-constants';
import { GameMode } from '@common/enums/game-mode';
import { SocketEvents } from '@common/enums/socket-event';
import { FormPlayer } from '@common/interfaces/form-player';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-game-lobby-page',
    imports: [HomeButtonComponent, AppMaterialModule, NgClass, ChatBoxComponent, MatSelectModule, MatFormFieldModule, MatOptionModule],
    templateUrl: './game-lobby-page.component.html',
    styleUrl: './game-lobby-page.component.scss',
})
export class GameLobbyPageComponent implements OnInit, OnDestroy {
    isHost: boolean = true;
    selectedPlayer: FormPlayer | null = null;
    inGameService = inject(InGameService);
    private getLobbyAccesibilitySubscription: Subscription;
    private updateAccesibilitySubscription: Subscription;
    private kickPlayerSubscription: Subscription;
    private deleteLobbySubscription: Subscription;
    private addVirtualSubscription: Subscription;
    private changeAiTypeSubscription: Subscription;
    private dialog = inject(MatDialog);
    private lobbyService = inject(LobbyService);
    private socketService = inject(SocketClientService);
    private router = inject(Router);
    private snackBar = inject(MatSnackBar);

    get usedAvatars() {
        return this.inGameService.usedAvatars;
    }

    ngOnInit() {
        this.isHost = this.inGameService.lobby?.host === this.inGameService.selfPlayer?.name;
        this.socketService.on(SocketEvents.UpdatePlayerList, (playerList: FormPlayer[]) => {
            if (this.inGameService.lobby) {
                this.inGameService.lobby.players = playerList;
                this.getLobbyAccesibilitySubscription = this.lobbyService.getLobbyAccesibility(this.inGameService.lobby.code).subscribe({
                    next: (response) => {
                        if (this.inGameService.lobby) this.inGameService.lobby.isLocked = response;
                    },
                });
            }
        });

        this.socketService.on(SocketEvents.KickedFromLobby, (data: { message: string }) => {
            this.handleLobbyExit(data.message);
        });

        this.socketService.on(SocketEvents.HostQuit, (data: { message: string }) => {
            if (!this.isHost) this.handleLobbyExit(data.message);
        });

        this.socketService.on(SocketEvents.NavigateToPlayScreen, () => {
            this.router.navigate(['/play']);
        });

        this.socketService.on(SocketEvents.LobbyAccess, () => {
            if (this.inGameService.lobby) {
                if (!this.isHost) this.inGameService.lobby.isLocked = !this.inGameService.lobby.isLocked;
            }
        });

        this.socketService.on(SocketEvents.AvatarListUpdated, (usedAvatars: number[]) => {
            this.inGameService.usedAvatars = [...usedAvatars];
        });

        this.socketService.on(SocketEvents.AiTypeChanged, (player: FormPlayer) => {
            if (this.inGameService.lobby) {
                const playerIndex = this.inGameService.lobby.players.findIndex((p) => p.name === player.name);
                if (playerIndex !== -1) this.inGameService.lobby.players[playerIndex].type = player.type;
            }
        });
    }

    toggleLock() {
        if (this.inGameService.lobby?.players.length !== this.inGameService.lobby?.maxPlayers && this.inGameService.lobby?.code && this.isHost) {
            this.updateAccesibilitySubscription = this.lobbyService
                .updateLobbyAccesibility(this.inGameService.lobby.code, { isLocked: !this.inGameService.lobby.isLocked })
                .subscribe({
                    next: () => {
                        if (this.inGameService.lobby) {
                            this.inGameService.lobby.isLocked = !this.inGameService.lobby.isLocked;
                            this.socketService.send(SocketEvents.AccesibilityChanged, this.inGameService.lobby.code);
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
            this.kickPlayerSubscription = this.lobbyService.kickPlayer(this.inGameService.lobby.code, this.selectedPlayer).subscribe({
                next: (response) => {
                    this.inGameService.lobby = response;
                    this.socketService.send(SocketEvents.KickPlayer, { player: this.selectedPlayer, lobbyCode: this.inGameService.lobby.code });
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
            this.socketService.send(SocketEvents.HostQuit, this.inGameService.lobby?.code);
            if (this.inGameService.lobby)
                this.deleteLobbySubscription = this.lobbyService.deleteLobby(this.inGameService.lobby.code).subscribe({
                    next: () => {
                        this.inGameService.clearData();
                    },
                    error: (err) => {
                        this.dialog.open(PopupDialogComponent, { data: err.error.message });
                    },
                });
        } else {
            if (this.inGameService.selfPlayer && this.inGameService.lobby?.code)
                this.kickPlayerSubscription = this.lobbyService.kickPlayer(this.inGameService.lobby.code, this.inGameService.selfPlayer).subscribe({
                    next: () => {
                        this.socketService.send(SocketEvents.GuestLeaveLobby, {
                            player: this.inGameService.selfPlayer,
                            lobbyCode: this.inGameService.lobby?.code,
                        });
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
            this.addVirtualSubscription = this.lobbyService.addVirtualPlayer(this.inGameService.lobby.code, this.usedAvatars).subscribe({
                next: (response) => {
                    this.inGameService.lobby = response;
                    const lastPlayerAvatar = response.players[response.players.length - 1].imageAvatarUrl;
                    const avatarIndex = AVATARS.indexOf(lastPlayerAvatar);
                    if (avatarIndex !== -1) this.usedAvatars.push(avatarIndex);
                    this.socketService.send(SocketEvents.VirtualPlayerAdded, { lobbyCode: response.code, players: response.players });
                },
            });
        }
    }

    changeVirtualPlayerType(player: FormPlayer, type: string) {
        if (player.type === type) return;
        if (this.inGameService.lobby) {
            this.changeAiTypeSubscription = this.lobbyService.updateAiType(this.inGameService.lobby.code, player, type).subscribe({
                next: (response) => {
                    if (this.inGameService.lobby) {
                        const playerIndex = this.inGameService.lobby.players.findIndex((p) => p.name === response.name);
                        const tilePlayer = this.inGameService.lobby.game.map.find((t) => t.player?.name === response.name)?.player;
                        if (tilePlayer) tilePlayer.type = response.type;
                        this.inGameService.lobby.players[playerIndex].type = response.type;
                        this.socketService.send(SocketEvents.AiTypeChanged, { lobbyCode: this.inGameService.lobby.code, player: response });
                    }
                },
            });
        }
    }

    ngOnDestroy() {
        this.addVirtualSubscription?.unsubscribe();
        this.kickPlayerSubscription?.unsubscribe();
        this.deleteLobbySubscription?.unsubscribe();
        this.changeAiTypeSubscription?.unsubscribe();
        this.updateAccesibilitySubscription?.unsubscribe();
        this.getLobbyAccesibilitySubscription?.unsubscribe();
        this.socketService.off(SocketEvents.UpdatePlayerList);
        this.socketService.off(SocketEvents.KickedFromLobby);
        this.socketService.off(SocketEvents.HostQuit);
        this.socketService.off(SocketEvents.NavigateToPlayScreen);
        this.socketService.off(SocketEvents.LobbyAccess);
        this.socketService.off(SocketEvents.AvatarListUpdated);
        this.socketService.off(SocketEvents.AiTypeChanged);
    }

    startGame() {
        if (this.inGameService.lobby && this.inGameService.lobby.game.mode === GameMode.Ctf && this.inGameService.lobby.players.length % 2 !== 0) {
            this.snackBar.open('Le nombre de joueurs doit être pair en mode CTF.', 'Fermer', { duration: SNACK_BAR_DURATION });
            return;
        }
        this.socketService.send(SocketEvents.HostStartsGame, this.inGameService.lobby);
        this.router.navigate(['/play']);
        this.socketService.send(SocketEvents.GetPlayerOrder, this.inGameService.lobby);
        this.socketService.send(SocketEvents.CountdownStart, this.inGameService.lobby?.code);
    }

    private handleLobbyExit(message: string) {
        this.snackBar.open(message, 'Fermer', { duration: SNACK_BAR_DURATION });
        this.inGameService.clearData();
        this.router.navigate(['/home']);
    }
}
