import { DatePipe, NgClass } from '@angular/common';
import { Component, inject, Input } from '@angular/core';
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
export class GameComponent {
    @Input() game!: Game;
    @Input() isAdmin: boolean;

    error: string;
    gameDataForm = inject(GameDataFormService);

    constructor(private gameService: GameService) {}

    updateSelectedGame(): void {
        this.gameDataForm.setSelectedGame(this.game);
        this.game.size;
        console.log(this.game.size);
        console.log(this.game.map)
    }

    toggleVisibility() {
        this.gameService.updateGameVisibilityById(this.game.id, { isVisible: !this.game.isVisible })
            .subscribe({
                next: () => {
                    this.game.isVisible = !this.game.isVisible;
                },
                error: (err) => console.error("Error updating game visibility", err)
            });
    }
}
