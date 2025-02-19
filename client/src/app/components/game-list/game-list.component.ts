import { Component, EventEmitter, inject, Input, OnChanges, OnInit } from '@angular/core';
import { GameComponent } from '@app/components/game/game.component';
import { Game } from '@app/interfaces/game';
import { EditGameService } from '@app/services/edit-game.service';
import { GameDataFormService } from '@app/services/game-data-form.service';
import { GameService } from '@app/services/game-services/game.service';

@Component({
    selector: 'app-game-list',
    imports: [GameComponent],
    templateUrl: './game-list.component.html',
    styleUrl: './game-list.component.scss',
})
export class GameListComponent implements OnInit, OnChanges {
    @Input() reloadEvent: EventEmitter<void>;

    @Input() games: Game[] = [];
    error: string | null = null;

    readonly gameDataForm = inject(GameDataFormService);
    readonly editGameService = inject(EditGameService);

    constructor(private gameService: GameService) {}

    ngOnInit() {
        this.gameDataForm.reloadEvent.subscribe(() => this.loadGameList());
        this.editGameService.gameSaved.subscribe(() => this.loadGameList());

        this.loadGameList();
    }

    ngOnChanges() {
        this.loadGameList();
    }

    loadGameList() {
        this.gameService.getGames(this.gameDataForm.isAdmin).subscribe({
            next: (game) => {
                this.games = game;
            },
            error: (error) => {
                this.error = error;
            },
        });
    }
}
