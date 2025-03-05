import { EventEmitter, inject, Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { NavigationStart, Router } from '@angular/router';
import { PopupDialogComponent } from '@app/components/popup-dialog/popup-dialog.component';
import { FormPlayer } from '@app/interfaces/form-player';
import { Game } from '@common/game';
import { firstValueFrom, Subscription } from 'rxjs';
import { GameService } from '@app/services/game-services/game.service';

const POPUP_DELETED_ERROR_MESSAGE = 'Le jeu a déjà été supprimé';

@Injectable({
    providedIn: 'root',
})
export class GameDataFormService {
    readonly dialog = inject(MatDialog);
    reloadEvent = new EventEmitter<void>();
    selectedGame: Game | null = null;
    formInfo: FormPlayer | null = null;
    isAdmin: boolean = false;
    private router = inject(Router);
    private gameService = inject(GameService);
    private routerSubscription: Subscription;
    private deleteGameSubscription: Subscription;

    constructor() {
        this.routerSubscription = this.router.events.subscribe((event) => {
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
            this.deleteGameSubscription = this.gameService.deleteGame(this.selectedGame.id).subscribe({
                next: () => {
                    this.selectedGame = null;
                    this.reloadEvent.emit();
                },
                error: () => {
                    this.dialog.open(PopupDialogComponent, { data: POPUP_DELETED_ERROR_MESSAGE });
                    this.reloadEvent.emit();
                },
            });
        }
    }

    ngOnDestroy() {
        this.routerSubscription.unsubscribe();
        this.deleteGameSubscription.unsubscribe
    }
}
