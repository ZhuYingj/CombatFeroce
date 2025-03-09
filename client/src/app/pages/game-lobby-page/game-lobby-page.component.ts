import { NgClass } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { PopupDialogComponent } from '@app/components/popup-dialog/popup-dialog.component';
import { MAX_PLAYERS } from '@app/constants/game-lobby-constants';
import { AppMaterialModule } from '@app/modules/material.module';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { LobbyService } from '@app/services/lobby-services/lobby.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { FormPlayer } from '@common/interfaces/form-player';
import { Subscription } from 'rxjs';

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
    private kickPlayerSubscription: Subscription;
    private deleteLobbySubscription: Subscription;
    private lobbyAccesibilitySubscription: Subscription;
    private addVirtualPlayerSubscription: Subscription;
    private readonly _router = inject(Router);
    
    ngOnInit() {
        this.isHost = this.inGameService.lobby?.host === this.inGameService.selfPlayer?.name;
        this.players = this.inGameService.lobby?.players ?? [];
        this.socketService.on('updatePlayerList', (playerList: FormPlayer[]) => {
            this.players = playerList;
        });

        this.socketService.on('guestLeftLobby', (data: { message: string }) => {
            this.dialog.open(PopupDialogComponent, { data: data.message });
        });

        this.socketService.on('kickedFromLobby', (data: { message: string }) => {
            this.handleLobbyExit(data.message);
        });

        this.socketService.on('hostQuit', (data: { message: string }) => {
            if(!this.isHost) 
                this.handleLobbyExit(data.message);
        });
    }

    toggleLock() {
        if(this.inGameService.lobby?.players.length !== MAX_PLAYERS) {
            this.lobbyAccesibilitySubscription = this.lobbyService.updateLobbyAccesibility(this.inGameService.lobby?.code || '', { isLocked: !this.inGameService.lobby?.isLocked}).subscribe({
                next: () => {
                    if (this.inGameService.lobby) 
                        this.inGameService.lobby.isLocked = !this.inGameService.lobby.isLocked;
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
            this.kickPlayerSubscription = this.lobbyService.kickPlayer(this.inGameService.lobby?.code || '', this.selectedPlayer).subscribe();
            this.socketService.send('kickPlayer',  { player: this.selectedPlayer, lobbyCode: this.inGameService.lobby?.code });
            this.selectedPlayer = null;
        }
    }

    deleteLobby() {
        if(this.isHost) {
            this.socketService.send('hostQuit', this.inGameService.lobby?.code);
            this.deleteLobbySubscription = this.lobbyService.deleteLobby(this.inGameService.lobby?.code || '').subscribe(() => {this.players = [];}); 
        } else { //Quit lobby as a guest here
            this.socketService.send('guestLeaveLobby', {player : this.inGameService.selfPlayer, lobbyCode: this.inGameService.lobby?.code});
            if(this.inGameService.selfPlayer) 
                this.lobbyService.kickPlayer(this.inGameService.lobby?.code || '', this.inGameService.selfPlayer).subscribe();
        }
        this.inGameService.clearData();
    }

    addVirtualPlayer() {
      if(this.inGameService.lobby) {
          this.addVirtualPlayerSubscription = this.lobbyService.addVirtualPlayer(this.inGameService.lobby?.code).subscribe({
              next : (response) => {
                this.players = response.players;
                this.inGameService.lobby = response;
                this.socketService.send('virtualPlayerAdded', {lobbyCode : response.code, players: response.players});
              }
          });
      }  
    }

    ngOnDestroy() {
        this.socketService.getSocket().off('updatePlayerList');
        this.socketService.getSocket().off('guestLeftLobby');
        this.socketService.getSocket().off('kickedFromLobby');
        this.socketService.getSocket().off('hostQuit');
        this.kickPlayerSubscription.unsubscribe();
        this.deleteLobbySubscription.unsubscribe();
        this.addVirtualPlayerSubscription.unsubscribe();
        this.lobbyAccesibilitySubscription.unsubscribe();
    }

    private handleLobbyExit(message: string) {
        this.dialog.open(PopupDialogComponent, { data: message });
        this.inGameService.clearData();
        this._router.navigate(['/home']);
    }
}
