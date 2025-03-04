import { Component, inject, OnInit } from '@angular/core';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { InGameService } from '@app/services/in-game-services/in-game.service';

const CODE_LENGTH = 4;
const BASE_DECIMAL = 10;
@Component({
    selector: 'app-game-lobby-page',
    imports: [HomeButtonComponent],
    templateUrl: './game-lobby-page.component.html',
    styleUrl: './game-lobby-page.component.scss',
})
export class GameLobbyPageComponent implements OnInit {
    lobbyCode: string = '';
    readonly inGameService = inject(InGameService);

    ngOnInit(): void {
        const existingCode = this.inGameService.codeAcess;
        if (existingCode) {
            this.lobbyCode = existingCode;
        } else {
            this.generateLobbyCode();
        }
    }

    generateLobbyCode(): void {
        for (let i = 0; i < CODE_LENGTH; i++) {
            this.lobbyCode += Math.floor(Math.random() * BASE_DECIMAL);
        }
        this.inGameService.codeAcess = this.lobbyCode;
    }
}
