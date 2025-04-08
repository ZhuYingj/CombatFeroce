import { EventEmitter, inject, Injectable, OnDestroy, Output } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router } from '@angular/router';
import { GameService } from '@app/services/game-services/game.service';
import { MapEditService } from '@app/services/map-edit-services/map-edit.service';
import { GameMode } from '@common/enums/game-mode';
import { MapSize } from '@common/enums/map-size';
import { TileTypes } from '@common/enums/tile-type';
import { Game } from '@common/interfaces/game';
import { Subscription } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';

@Injectable({
    providedIn: 'root',
})
export class EditGameService implements OnDestroy {
    @Output() gameSaved = new EventEmitter<void>();
    private mapEditService = inject(MapEditService);

    currentGame: Game = {
        name: '',
        size: MapSize.Small,
        mode: '',
        description: '',
        isVisible: false,
        lastModified: new Date(),
        imageUrl: '',
        id: '',
        nStartPoints: 0,
        map: [],
    };

    private route = inject(ActivatedRoute);
    private gameService = inject(GameService);
    private router = inject(Router);
    private snackBar = inject(MatSnackBar);
    private subscriptions: Subscription[] = [];

    initializeEditPage() {
        this.resetCurrentGameInfo();
        this.setGamePropertiesFromQueryParams();
        this.mapEditService.currentSelectedType = TileTypes.None;
        if (!(this.currentGame.id === '')) {
            const sub = this.gameService.getGameById(this.currentGame.id).subscribe((game) => {
                this.currentGame = game;
            });
            this.subscriptions.push(sub);
        }
    }

    setGamePropertiesFromQueryParams() {
        this.currentGame.id = this.getQueryParam('gameId') ? this.getQueryParam('gameId') : '';
        const gameSizeParam = parseInt(this.getQueryParam('gamesize'), 10);
        this.currentGame.size =
            gameSizeParam === MapSize.Small
                ? MapSize.Small
                : gameSizeParam === MapSize.Medium
                ? MapSize.Medium
                : gameSizeParam === MapSize.Large
                ? MapSize.Large
                : MapSize.Small;
        this.currentGame.mode = (this.getQueryParam('gamemode') as GameMode) || '';
    }

    resetCurrentGameInfo() {
        this.currentGame.name = '';
        this.currentGame.description = '';
    }

    resetGame() {
        this.mapEditService.resetMap();
        if (!(this.currentGame.id === '')) {
            const sub = this.gameService.getGameById(this.currentGame.id).subscribe((game) => {
                this.currentGame.name = game.name;
                this.currentGame.description = game.description;
            });
            this.subscriptions.push(sub);
        } else {
            this.resetCurrentGameInfo();
        }
    }

    getQueryParam(param: string): string {
        return this.route.snapshot.queryParams[param];
    }

    validateAndSaveGame() {
        this.currentGame.map = this.mapEditService.map;
        const sub = this.gameService.validateGame(this.currentGame).subscribe({
            next: (res) => {
                if (res.valid) {
                    this.saveOrUpdateGame();
                    this.router.navigate(['/admin']);
                } else {
                    this.snackBar.open(`Le jeu n'est pas valide : \n${res.errorMessages}`, 'Fermer', {
                        duration: 5000,
                    });
                }
            },
        });
        this.subscriptions.push(sub);
    }

    saveOrUpdateGame() {
        if (this.currentGame.id === '') {
            this.currentGame.id = uuidv4();
            const sub = this.gameService.addGame(this.currentGame).subscribe(() => {
                this.gameSaved.emit();
            });
            this.subscriptions.push(sub);
        } else {
            const sub = this.gameService.updateGame(this.currentGame).subscribe(() => {
                this.gameSaved.emit();
            });
            this.subscriptions.push(sub);
        }
    }

    ngOnDestroy() {
        this.subscriptions.forEach((sub) => sub.unsubscribe());
    }
}
