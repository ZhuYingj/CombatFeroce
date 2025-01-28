import { Component, OnInit } from '@angular/core';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { GameDataFormService } from '@app/services/game-data-form.service';
@Component({
    selector: 'app-game-lobby-page',
    imports: [HomeButtonComponent],
    templateUrl: './game-lobby-page.component.html',
    styleUrl: './game-lobby-page.component.scss',
})
export class GameLobbyPageComponent implements OnInit {
    lobbyCode: string = '';
    // le jeu et les characters, probably saved dans le session storage. Le lobby et sont code doit persister au refresh de la page aussi

    constructor(private gameDataFormService : GameDataFormService) {}

    ngOnInit(): void {
        let existingCode = this.gameDataFormService.getCodeAccess();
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
        this.gameDataFormService.setCodeAccess(this.lobbyCode);
    }
}
