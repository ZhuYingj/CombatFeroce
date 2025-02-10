import { Component, inject, Input, OnChanges, OnInit } from '@angular/core';
import { GameComponent } from '@app/components/game/game.component';
import { Game } from '@app/interfaces/game';
import { GameDataFormService } from '@app/services/game-data-form.service';
import { GameService } from '@app/services/game-services/game.service';
import { firstValueFrom } from 'rxjs';

@Component({
    selector: 'app-game-list',
    imports: [GameComponent],
    templateUrl: './game-list.component.html',
    styleUrl: './game-list.component.scss',
})
export class GameListComponent implements OnChanges, OnInit {
    @Input() isAdmin: boolean;
    games: Game[] = [];
    error: string | null = null;
    gameDataForm = inject(GameDataFormService);

    constructor(private gameService: GameService) {}

    ngOnInit() {
        this.loadGameList();
    }

    ngOnChanges() {
        this.loadGameList();
    }

    loadGameList() {
        this.gameService.getGames(this.isAdmin).subscribe({
            next: (game) => {
                this.games = game;
            },
            error: (error) => {
                this.error = error;
            },
        });
    }

    async selectGame(game: Game) {
        if (this.gameDataForm.getSelectedGame() !== game) {
            this.gameDataForm.setSelectedGame(game);
        }
        const isValid = await this.isGameAvailable();
        if (!isValid) {
            this.gameDataForm.clearSelectedGame();
            this.ngOnInit();
        }
    }

    async isGameAvailable(): Promise<boolean> {
        const game = this.gameDataForm.getSelectedGame();
        if (game) {
            try {
                const isValid = await firstValueFrom(this.gameService.getGameValidity(game.id, this.isAdmin));
                return isValid;
            } catch (error) {
                return false;
            }
        }
        return false;
    }
}
