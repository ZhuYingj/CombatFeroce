import { EventEmitter, inject, Injectable, OnDestroy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { NavigationStart, Router } from '@angular/router';
import { PopupDialogComponent } from '@app/components/popup-dialog/popup-dialog.component';
import { POPUP_DELETED_ERROR_MESSAGE } from '@app/constants/game-page-constants';
import { GameService } from '@app/services/game-services/game.service';
import { FormPlayer } from '@common/interfaces/form-player';
import { Game } from '@common/interfaces/game';
import { firstValueFrom, Subscription } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class GameDataFormService implements OnDestroy {
    reloadEvent = new EventEmitter<void>();
    selectedGame: Game | null = null;
    formInfo: FormPlayer | null = null;
    isAdmin: boolean = false;
    private deleteGameSubscription: Subscription;
    private dialog = inject(MatDialog);
    private router = inject(Router);
    private gameService = inject(GameService);

    constructor() {
        this.router.events.subscribe((event) => {
            if (event instanceof NavigationStart) {
                this.clearStoredData();
            }
        });
    }

    clearStoredData() {
        this.isAdmin = false;
        this.selectedGame = null;
        this.formInfo = null;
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

    ngOnDestroy(): void {
        this.deleteGameSubscription?.unsubscribe();
    }
}
