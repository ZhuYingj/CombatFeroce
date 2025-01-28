import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { GameComponent } from '@app/components/game/game.component';
import { Game } from '@app/interfaces/game';
import { GameService } from '@app/services/game-services/game.service';

import { firstValueFrom } from 'rxjs';
@Component({
    selector: 'app-game-list',
    imports: [GameComponent],
    templateUrl: './game-list.component.html',
    styleUrl: './game-list.component.scss',
})
export class GameListComponent implements OnInit {
    @Input() isAdmin: boolean;
    @Output() gameSelected = new EventEmitter<Game>();

    games: Game[] = [];
    error: string | null = null;
    selectedGame: Game | null = null;

      constructor(private gameService: GameService) {}

    ngOnInit() {
        this.loadGameList();
        console.log('Games in GameListComponent:', this.games);
        // this.gameService.getGames(this.isAdmin).subscribe({
        //     next: (game) => {
        //         this.games = game;
        //     },
        //     error: (error) => {
        //         this.error = error;
        //     },
        // });
    }

    ngAfterViewInit(){
        console.log("list render");
    }

    loadGameList(){
        this.gameService.getAllGames().subscribe({
            next: (game) => {
                this.games = game;
                console.log(this.games);
            },
            error: (error) => {
                this.error = error;
            },
        });
    }

    async selectGame(game: Game) {
        if (this.selectedGame !== game) {
            this.selectedGame = game;
            this.gameSelected.emit(game);
        }
        const isValid = await this.isGameAvailable();
        if (!isValid) {
            this.selectedGame = null;
            this.gameSelected.emit(undefined);
            this.ngOnInit();
        }
    }

    async isGameAvailable(): Promise<boolean> {
        if (this.selectedGame) {
            try {
                const isValid = await firstValueFrom(this.gameService.getGameValidity(this.selectedGame.id));
                return isValid;
            } catch (error) {
                return false;
            }
        }
        return false;
    }
}
