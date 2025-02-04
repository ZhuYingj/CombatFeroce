import { Component, inject, OnInit } from '@angular/core';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { InGameService } from '@app/services/in-game.service';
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
        const existingCode = this.inGameService.getCodeAccess();
        if (existingCode) {
            this.lobbyCode = existingCode;
        } else {
            this.generateLobbyCode();
        }
    }

    generateLobbyCode(): void {
        const codeLength = 4;
        const baseDecimal = 10;
        for (let i = 0; i < codeLength; i++) {
            this.lobbyCode += Math.floor(Math.random() * baseDecimal);
        }
        this.inGameService.setCodeAccess(this.lobbyCode);
    }
}
