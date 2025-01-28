import { Component, OnInit } from '@angular/core';

@Component({
    selector: 'app-game-lobby-page',
    imports: [],
    templateUrl: './game-lobby-page.component.html',
    styleUrl: './game-lobby-page.component.scss',
})
export class GameLobbyPageComponent implements OnInit {
    lobbyCode: string = '';
    // le jeu et les characters, probably saved dans le session storage. Le lobby et sont code doit persister au refresh de la page aussi

    ngOnInit(): void {
        this.generateLobbyCode();
    }

    generateLobbyCode(): void {
        const codeLength = 4;
        const baseDecimal = 10;
        for (let i = 0; i < codeLength; i++) {
            this.lobbyCode += Math.floor(Math.random() * baseDecimal);
        }
    }
}
