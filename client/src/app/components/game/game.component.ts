import { DatePipe, NgClass } from '@angular/common';
import { Component, inject, Input, OnInit } from '@angular/core';
import { MapPreviewComponent } from '@app/components/map-preview/map-preview.component';
import { Game } from '@app/interfaces/game';
import { AppMaterialModule } from '@app/modules/material.module';
import { GameDataFormService } from '@app/services/game-data-form.service';
import { GameService } from '@app/services/game-services/game.service';

@Component({
    selector: 'app-game',
    imports: [DatePipe, NgClass, AppMaterialModule, MapPreviewComponent],
    templateUrl: './game.component.html',
    styleUrl: './game.component.scss',
})
export class GameComponent implements OnInit {
    @Input() game!: Game;

    error: string;
    readonly gameDataForm = inject(GameDataFormService);

    constructor(private gameService: GameService) {}

    ngOnInit() {
        this.updateMapPreview();
    }

    updateMapPreview() {
        this.gameService.getGameById(this.game.id).subscribe({
            next: (game) => {
                this.game.map = game.map;
            },
            error: () => {
                throw new Error('Error getting game map');
            },
        });
    }

    updateSelectedGame() {
        this.gameDataForm.selectedGame = this.game;
    }

    toggleVisibility() {
        this.gameService.updateGameVisibilityById(this.game.id, { isVisible: !this.game.isVisible }).subscribe({
            next: () => {
                this.game.isVisible = !this.game.isVisible;
            },
            error: () => {
                throw new Error('Error updating game visibility');
            },
        });
    }
}
