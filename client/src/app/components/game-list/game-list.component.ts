import { Component, OnInit } from '@angular/core';
import { Game } from '@app/interfaces/game';
import { GameService } from '@app/services/game-services/game.service';
import { GameComponent } from '../game/game.component';

@Component({
    selector: 'app-game-list',
    imports: [GameComponent],
    templateUrl: './game-list.component.html',
    styleUrl: './game-list.component.scss',
})
export class GameListComponent implements OnInit {
    games: Game[] = [];
    error: string | null = null;
    show:boolean = false;
    constructor(private gameService: GameService) {}

    ngOnInit() {
        this.show = false;
        this.gameService.getGames().subscribe({
            next: (game) => {
                this.games = game;
                console.log(this.games);
                this.show = true;
            },
            error: (error) => {
                this.error = error;
            },
        });
        console.log('Games in GameListComponent:', this.games);
    }
    
}
