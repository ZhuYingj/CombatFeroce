import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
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
    selectedGame: Game | null = null;

    @Input() isAdmin: boolean;
    @Output() gameSelected = new EventEmitter<Game>();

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

    selectGame(game: Game) {
        this.selectedGame = game;
        this.gameSelected.emit(game);
        //alert(`${this.selectedGame.name} was selected`);
    }
    
}
