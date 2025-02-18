import { EventEmitter, inject, Injectable } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { FormPlayer } from '@app/interfaces/form-player';
import { Game } from '@app/interfaces/game';
import { firstValueFrom } from 'rxjs';
import { GameService } from './game-services/game.service';
import { MatDialog } from '@angular/material/dialog';
import { PopupDialogComponent } from '@app/components/popup-dialog/popup-dialog.component';

const POPUP_DELETED_ERROR_MESSAGE = 'Le jeu a déjà été supprimé';

@Injectable({
    providedIn: 'root',
})
export class GameDataFormService {
    readonly dialog = inject(MatDialog);
    reloadEvent = new EventEmitter<void>();
    public selectedGame: Game | null = null;
    public formInfo: FormPlayer | null = null;
    public isAdmin: boolean = false;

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

    isGameAndFormValid(): boolean {
        return this.selectedGame !== null && this.formInfo !== null;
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
                    this.selectedGame = null;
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
                next: () => {
                    this.selectedGame = null;
                    this.reloadEvent.emit();
                },
                error: (error) => {
                    this.dialog.open(PopupDialogComponent, {data : POPUP_DELETED_ERROR_MESSAGE});
                    console.error(`Error deleting game: ${error.message}`);
                    this.reloadEvent.emit();
                },
            });
        }
    }
}
