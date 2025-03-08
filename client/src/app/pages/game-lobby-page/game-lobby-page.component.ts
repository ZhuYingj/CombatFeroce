import { NgClass } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { PopupDialogComponent } from '@app/components/popup-dialog/popup-dialog.component';
import { MAX_PLAYERS } from '@app/constants/game-lobby-constants';
import { FormPlayer } from '@app/interfaces/form-player';
import { AppMaterialModule } from '@app/modules/material.module';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { LobbyService } from '@app/services/lobby-services/lobby.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';

@Component({
    selector: 'app-game-lobby-page',
    imports: [HomeButtonComponent, AppMaterialModule, NgClass],
    templateUrl: './game-lobby-page.component.html',
    styleUrl: './game-lobby-page.component.scss',
})
export class GameLobbyPageComponent implements OnInit, OnDestroy{
    isHost: boolean = true;
    players: FormPlayer[] = [];
    selectedPlayer: FormPlayer|null = null;
    readonly dialog = inject(MatDialog);
    readonly inGameService = inject(InGameService);
    readonly lobbyService = inject(LobbyService);
    readonly socketService = inject(SocketClientService);
    private readonly _router = inject(Router);

    testSocketMessage = 'nothing';
    
    ngOnInit() {
        this.isHost = this.inGameService.lobby?.host === this.inGameService.selfPlayer?.name;
        this.players = this.inGameService.lobby?.players ?? [];
        this.socketService.on('updatePlayerList', (playerList: FormPlayer[]) => {
            this.players = playerList;
            if (this.inGameService.lobby) {
                this.inGameService.lobby.players = playerList;
                this.inGameService.lobby.isLocked = this.players.length === MAX_PLAYERS;
            }
        });

        this.socketService.on('guestLeftLobby', (data: { message: string }) => {
            this.dialog.open(PopupDialogComponent, { data: data.message });
        });

        this.socketService.on('kickedFromLobby', (data: { message: string }) => {
            this.dialog.open(PopupDialogComponent, { data: data.message });
            this._router.navigate(['/home']);

        });

        this.socketService.on('hostQuit', (data: { message: string }) => {
            if(!this.isHost) {
                this.dialog.open(PopupDialogComponent, { data: data.message });
                this._router.navigate(['/home']);
            }
        });
    }

    toggleLock() {
        if(this.inGameService.lobby?.players.length !== MAX_PLAYERS) {
            this.lobbyService.updateLobbyAccesibility(this.inGameService.lobby?.code || '', { isLocked: !this.inGameService.lobby?.isLocked}).subscribe({
                next: () => {
                    if (this.inGameService.lobby) {
                        this.inGameService.lobby.isLocked = !this.inGameService.lobby.isLocked;
                    }
                    
                }
            });
        }
    }

    updateSelectedPlayer(player: FormPlayer) {
        this.selectedPlayer = player;
        this.inGameService.selectedPlayer = player;
    }
    
    kickPlayer() {
        if (this.selectedPlayer) {
            this.lobbyService.kickPlayer(this.inGameService.lobby?.code || '', this.selectedPlayer).subscribe();
            this.socketService.send('kickPlayer',  { player: this.selectedPlayer, lobbyCode: this.inGameService.lobby?.code });
            this.selectedPlayer = null;
        } else {
            console.error('No player selected to kick');
        }
    }

    testSocket() {
        this.socketService.send('testSocket', (res: { message: string }) => {
            this.testSocketMessage = res.message;
        });
    }

    deleteLobby() {
        if(this.isHost) {
            this.socketService.send('hostQuit', this.inGameService.lobby?.code);
            this.lobbyService.deleteLobby(this.inGameService.lobby?.code || '').subscribe(() => {this.players = [];}); 
        } else { //Quit lobby as a guest here
            this.socketService.send('guestLeaveLobby', {player : this.inGameService.selfPlayer, lobbyCode: this.inGameService.lobby?.code});
            if(this.inGameService.selfPlayer) 
                this.lobbyService.kickPlayer(this.inGameService.lobby?.code || '', this.inGameService.selfPlayer).subscribe();
        }
        this.inGameService.selectedGame = null;
        this.inGameService.selfPlayer = null;
        this.inGameService.lobby = null;
        this.inGameService.selectedPlayer = null; 
        this.inGameService.usedAvatars = [];
    }
    ngOnDestroy() {
        this.socketService.getSocket().off('updatePlayerList');
        this.socketService.getSocket().off('guestLeftLobby');
        this.socketService.getSocket().off('kickedFromLobby');
        this.socketService.getSocket().off('hostQuit');
    }
}
