import { Component, inject, OnInit } from '@angular/core';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { FormPlayer } from '@app/interfaces/form-player';
import { AppMaterialModule } from '@app/modules/material.module';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { LobbyService } from '@app/services/lobby-services/lobby.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';

@Component({
    selector: 'app-game-lobby-page',
    imports: [HomeButtonComponent, AppMaterialModule],
    templateUrl: './game-lobby-page.component.html',
    styleUrl: './game-lobby-page.component.scss',
})
export class GameLobbyPageComponent implements OnInit {
    lobbyCode: string = '';
    isAdmin: boolean = true; //juste pour le moment
    readonly inGameService = inject(InGameService);
    readonly lobbyService = inject(LobbyService);
    readonly socketService = inject(SocketClientService);
    players = this.inGameService.players;

    testSocketMessage = 'nothing';

    ngOnInit(): void {
        this.lobbyService.createLobby(this.inGameService.players).subscribe({
            next: (response) => {
              if (response && response.code) {
                this.lobbyCode = response.code;
                this.inGameService.lobby = response;
                this.socketService.send('createLobby', {organisator: this.inGameService.players[0], lobbyCode : response.code});
              }
            },
            error: (err) => {
              console.error('Error creating lobby:', err);
            }
          });
          this.socketService.on('playerJoined', (updatedPlayers: FormPlayer[]) => {
            this.players = updatedPlayers;
            this.lobbyService.updateLobbyPlayers(this.lobbyCode, this.players).subscribe(() => {

            });
          });
    }

    toggleLock() {
        //update aussi dans mongoDB
        this.inGameService.isLobbyLocked = !this.inGameService.isLobbyLocked;
        this.lobbyService.updateLobbyAccesibility(this.lobbyCode, { isLocked: !this.inGameService.lobby?.isLocked}).subscribe({
            next: () => {
                this.inGameService.lobby.isLocked = !this.inGameService.lobby.isLocked;
            },
            error: (error) => {
             
            },
        });
    }
    
    kickPlayer() {
        //logique kick player
    }

    testSocket() {
        this.socketService.send('testSocket', (res: { message: string }) => {
            this.testSocketMessage = res.message;
        });
    }

    deleteLobby() {
        this.lobbyService.deleteLobby(this.lobbyCode).subscribe(() => {
            this.inGameService.players = [];
        }); 
    }
}