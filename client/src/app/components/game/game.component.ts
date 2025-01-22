import { DatePipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Game } from '@app/interfaces/game';

@Component({
    selector: 'app-game',
    imports: [DatePipe],
    templateUrl: './game.component.html',
    styleUrl: './game.component.scss',
})
export class GameComponent {
    @Input() game!: Game;
    isVisible: unknown;
    toggleVisibility(): void {
        this.isVisible = !this.isVisible;
    }
    deleteGame() {
        throw new Error('Method not implemented.');
    }
}
