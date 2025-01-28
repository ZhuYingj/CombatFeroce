import { DatePipe, NgClass } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Game } from '@app/interfaces/game';
import { GameService } from '@app/services/game-services/game.service';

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
    error: string;

    constructor(private gameService: GameService) {}

    sendSelectGame(): void {
        this.isSelected = true;
        this.gameSelected.emit(this.game);
    }

    toggleVisibility() {
        this.gameService.updateGameVisibilityById(this.game.id, { isVisible: !this.game.isVisible });
        console.log("toogle dans game component", this.game.isVisible);
    }

    functionPrint(): void {
        console.log("Hello");
    }
}
