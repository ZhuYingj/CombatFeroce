import { Component, OnInit } from '@angular/core';
import { GameComponent } from '../game/game.component';
import { Game } from '@app/interfaces/game';
import { GameService } from '@app/services/game-services/game.service';

@Component({
    selector: 'app-game-list',
    imports: [GameComponent],
    templateUrl: './game-list.component.html',
    styleUrl: './game-list.component.scss',
})
export class GameListComponent implements OnInit {
    games: Game[] = [];
    error: string | null = null;

    constructor(private gameService: GameService) {}

    ngOnInit() {
        this.gameService.getGames().subscribe({
            next: (game) => {
                this.games = game;
                console.log(this.games);
            },
            error: (error) => {
                this.error = error;
            },
        });
        console.log('Games in GameListComponent:', this.games);
    }
}
