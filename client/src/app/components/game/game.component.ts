import { DatePipe, NgClass } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Game } from '@app/interfaces/game';

@Component({
    selector: 'app-game',
    imports: [DatePipe, NgClass],
    templateUrl: './game.component.html',
    styleUrl: './game.component.scss',
})
export class GameComponent {
    @Input() isSelected: boolean = false;
    @Input() game!: Game;
    @Input() isAdmin: boolean;

    @Output() gameSelected = new EventEmitter<Game>();

    isVisible: unknown;
    toggleVisibility(): void {
        this.isVisible = !this.isVisible;
    }
    deleteGame() {
        throw new Error('Method not implemented.');
    }

    sendSelectGame(): void {
        this.isSelected = true;
        this.gameSelected.emit(this.game);
        // alert(`${game.name} was selected`);
    }
}
