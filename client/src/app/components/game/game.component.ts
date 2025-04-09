import { DatePipe, NgClass } from '@angular/common';
import { Component, inject, Input, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MapPreviewComponent } from '@app/components/map-preview/map-preview.component';
import { PopupDialogComponent } from '@app/components/popup-dialog/popup-dialog.component';
import { AppMaterialModule } from '@app/modules/material.module';
import { GameDataFormService } from '@app/services/game-data-form-services/game-data-form.service';
import { GameService } from '@app/services/game-services/game.service';
import { Game } from '@common/interfaces/game';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-game',
    imports: [DatePipe, NgClass, AppMaterialModule, MapPreviewComponent],
    templateUrl: './game.component.html',
    styleUrl: './game.component.scss',
})
export class GameComponent implements OnInit, OnDestroy {
    @Input() game!: Game;
    private gameDataForm = inject(GameDataFormService);
    private dialog = inject(MatDialog);
    private gameService = inject(GameService);
    private updateGameSubscription?: Subscription;
    private toggleVisibilitySubscription?: Subscription;

    get selectedGameId() {
        return this.gameDataForm.selectedGame?.id;
    }

    get isAdmin() {
        return this.gameDataForm.isAdmin;
    }

    ngOnInit() {
        this.updateMapPreview();
    }
    updateSelectedGame() {
        this.gameDataForm.selectedGame = this.game;
    }
    toggleVisibility() {
        this.toggleVisibilitySubscription = this.gameService.updateGameVisibilityById(this.game.id, { isVisible: !this.game.isVisible }).subscribe({
            next: () => {
                this.game.isVisible = !this.game.isVisible;
            },
            error: (err) => {
                this.dialog.open(PopupDialogComponent, { data: err.error.message });
            },
        });
    }

    ngOnDestroy() {
        this.updateGameSubscription?.unsubscribe();
        this.toggleVisibilitySubscription?.unsubscribe();
    }

    private updateMapPreview() {
        this.updateGameSubscription = this.gameService.getGameById(this.game.id).subscribe({
            next: (game) => {
                this.game.map = game.map;
            },
            error: (err) => {
                this.dialog.open(PopupDialogComponent, { data: err.error.message });
            },
        });
    }
}
