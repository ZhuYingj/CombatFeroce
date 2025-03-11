import { DatePipe, NgClass } from '@angular/common';
import { Component, inject, Input, OnDestroy, OnInit } from '@angular/core';
import { MapPreviewComponent } from '@app/components/map-preview/map-preview.component';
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

    error: string;
    readonly gameDataForm = inject(GameDataFormService);
    private gameService = inject(GameService);

    private updateGameSubscription?: Subscription;
    private toggleVisibilitySubscription?: Subscription;
    ngOnInit() {
        this.updateMapPreview();
    }

    updateMapPreview() {
        this.updateGameSubscription = this.gameService.getGameById(this.game.id).subscribe({
            next: (game) => {
                this.game.map = game.map;
            },
            error: (error) => {
                this.error = error;
            },
        });
    }

    updateSelectedGame() {
        this.gameDataForm.selectedGame = this.game;
    }

    toggleVisibility() {
        this.toggleVisibilitySubscription = this.gameService.updateGameVisibilityById(this.game.id, { isVisible: !this.game.isVisible }).subscribe({
            next: () => {
                this.game.isVisible = !this.game.isVisible;
            },
            error: (error) => {
                this.error = error;
            },
        });
    }
    ngOnDestroy() {
        this.updateGameSubscription?.unsubscribe();
        this.toggleVisibilitySubscription?.unsubscribe();
    }
}
