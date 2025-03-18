import { Component, CUSTOM_ELEMENTS_SCHEMA, EventEmitter, inject, Input, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { GameComponent } from '@app/components/game/game.component';
import { PopupDialogComponent } from '@app/components/popup-dialog/popup-dialog.component';
import { EditGameService } from '@app/services/edit-game-services/edit-game.service';
import { GameDataFormService } from '@app/services/game-data-form-services/game-data-form.service';
import { GameService } from '@app/services/game-services/game.service';
import { Game } from '@common/interfaces/game';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-game-list',
    imports: [GameComponent],
    templateUrl: './game-list.component.html',
    styleUrl: './game-list.component.scss',
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class GameListComponent implements OnInit, OnDestroy {
    @Input() reloadEvent: EventEmitter<void>;
    @Input() games: Game[] = [];

    private dialog = inject(MatDialog);
    private gameDataForm = inject(GameDataFormService);
    private editGameService = inject(EditGameService);
    private gameService = inject(GameService);

    private reloadEventSubscription?: Subscription;
    private gameSavedSubscription?: Subscription;
    private loadGameSubscription?: Subscription;

    ngOnInit() {
        this.reloadEventSubscription = this.gameDataForm.reloadEvent.subscribe(() => this.loadGameList());
        this.gameSavedSubscription = this.editGameService.gameSaved.subscribe(() => this.loadGameList());
        this.loadGameList();
    }

    ngOnDestroy() {
        this.reloadEventSubscription?.unsubscribe();
        this.gameSavedSubscription?.unsubscribe();
        this.loadGameSubscription?.unsubscribe();
    }

    private loadGameList() {
        this.loadGameSubscription = this.gameService.getGames(this.gameDataForm.isAdmin).subscribe({
            next: (game) => {
                this.games = game;
            },
            error: (err) => {
                this.dialog.open(PopupDialogComponent, { data: err.error.message });
            },
        });
    }
}
