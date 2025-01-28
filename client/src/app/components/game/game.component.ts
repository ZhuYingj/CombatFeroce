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

    sendSelectGame(): void {
        this.isSelected = true;
        this.gameSelected.emit(this.game);
    }
    error: string;

    constructor() {}

    toggleVisibility(): void {
        this.game.isVisible = !this.game.isVisible;
    }

    functionPrint(): void {
        console.log("Hello");
    }
}
