import { EventEmitter, Injectable } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { FormPlayer } from '@app/interfaces/form-player';
import { Game } from '@app/interfaces/game';
import { firstValueFrom } from 'rxjs';
import { GameService } from './game-services/game.service';

@Injectable({
    providedIn: 'root',
})
export class GameDataFormService {
    reloadEvent = new EventEmitter<void>();
    private selectedGame: Game | null = null;
    private formInfo: FormPlayer | null = null;
    private isAdmin: boolean = false;

    constructor(
        private router: Router,
        private gameService: GameService,
    ) {
        this.router.events.subscribe((event) => {
            if (event instanceof NavigationStart) {
                this.clearStoredData();
            }
        });
    }

    getAdmin() {
        return this.isAdmin;
    }

    setAdmin() {
        this.isAdmin = true;
    }

    setSelectedGame(game: Game): void {
        this.selectedGame = game;
    }

    clearSelectedGame(): void {
        this.selectedGame = null;
    }

    isGameAndFormValid(): boolean {
        return this.selectedGame !== null && this.formInfo !== null;
    }

    getSelectedGame(): Game | null {
        return this.selectedGame;
    }

    setFormInfo(form: FormPlayer) {
        this.formInfo = form;
    }

    getFormInfo(): FormPlayer | null {
        return this.formInfo;
    }

    clearStoredData() {
        this.isAdmin = false;
        this.selectedGame = null;
        this.formInfo = null;
    }

    async isGameAvailable(): Promise<boolean> {
        if (this.selectedGame) {
            try {
                const isValid = await firstValueFrom(this.gameService.getGameValidity(this.selectedGame.id, this.isAdmin));
                if (!isValid) {
                    this.clearSelectedGame();
                }
                this.reloadEvent.emit();
                return isValid;
            } catch (error) {
                return false;
            }
        }
        return false;
    }

    deleteSelectedGame() {
        if (this.selectedGame) {
            this.gameService.deleteGame(this.selectedGame.id).subscribe({
                next: (response) => {
                    const responseString = JSON.stringify(response);
                    const responseParsed = JSON.parse(responseString);
                    responseParsed.acknowledged ? responseParsed.deletedCount : console.log('Game not deleted');
                    this.clearSelectedGame();
                    this.reloadEvent.emit();
                    if (responseParsed.deletedCount === 0) {
                        throw new Error('Game not deleted');
                    }
                },
                error: (error) => {
                    error = `Error deleting game: ${error.message}`;
                },
            });
        }
    }
}
