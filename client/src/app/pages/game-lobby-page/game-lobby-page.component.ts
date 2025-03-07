import { Component, inject, OnInit } from '@angular/core';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { AppMaterialModule } from '@app/modules/material.module';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';

const CODE_LENGTH = 4;
const BASE_DECIMAL = 10;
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
    readonly socketService = inject(SocketClientService);

    testSocketMessage = 'nothing';

    ngOnInit(): void {
        const existingCode = this.inGameService.lobbyCode;
        existingCode ? (this.lobbyCode = existingCode) : this.generateLobbyCode();
        //logique pour update isAdmin, true if player id = organizer id quand on fait un http.get dans mongoDB ONGOING_GAME collection
    }

    generateLobbyCode(): void {
        for (let i = 0; i < CODE_LENGTH; i++) {
            this.lobbyCode += Math.floor(Math.random() * BASE_DECIMAL);
        }
        this.inGameService.lobbyCode = this.lobbyCode;
        //TODO c<est le cote serveur qui doit generer un code daccess, il validera si pas doublon avant de send au client
    }

    toggleLock() {
        //update aussi dans mongoDB
        this.inGameService.isLobbyLocked = !this.inGameService.isLobbyLocked;
    }

    kickPlayer() {
        //logique kick player
    }

    testSocket() {
        this.socketService.send('testSocket', (res: { message: string }) => {
            this.testSocketMessage = res.message;
        });
    }
}