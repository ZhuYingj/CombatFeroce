import { EventEmitter, Injectable, Output, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router } from '@angular/router';
import { Game } from '@common/game';
import { GameService } from '@app/services/game-services/game.service';
import { IdService } from '@app/services/id-services/id.service';
import { MapEditService } from '@app/services/map-edit-services/map-edit.service';
import { MapSize } from '@common/map-size';
import { TileTypes } from '@common/tile-type';
import { Subscription } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class EditGameService {
    @Output() gameSaved = new EventEmitter<void>();
    mapEditService = inject(MapEditService);

    currentGame: Game = {
        name: '',
        size: MapSize.SMALL,
        mode: '',
        description: '',
        isVisible: false,
        lastModified: new Date(),
        imageUrl: '',
        id: '',
        nStartPoints: 0,
        map: [],
    };

    gameMode: string;
    gameSize: number;
    gameId: string;
    private route = inject(ActivatedRoute);
    private gameService = inject(GameService);
    private idService = inject(IdService);
    private router = inject(Router);
    private snackBar = inject(MatSnackBar);
    private getGameByIdSubscription: Subscription;
    private addGameSubscription: Subscription;
    private updateGameSubscription: Subscription;
    private validateGameSubscription: Subscription;
    private resetGameSubscription: Subscription;

    initializeEditPage() {
        this.resetCurrentGameInfo();
        this.setGamePropertiesFromQueryParams();
        this.mapEditService.currentSelectedType = TileTypes.NONE;
        if (!(this.currentGame.id === '')) {
            this.getGameByIdSubscription = this.gameService.getGameById(this.currentGame.id).subscribe((game) => {
                this.currentGame = game;
            });
        }
    }

    setGamePropertiesFromQueryParams() {
        this.currentGame.id = this.getQueryParam('gameId') ? this.getQueryParam('gameId') : '';
        const gameSizeParam = parseInt(this.getQueryParam('gamesize'), 10);
        this.currentGame.size =
            gameSizeParam === MapSize.SMALL
                ? MapSize.SMALL
                : gameSizeParam === MapSize.MEDIUM
                ? MapSize.MEDIUM
                : gameSizeParam === MapSize.LARGE
                ? MapSize.LARGE
                : MapSize.SMALL;
        this.currentGame.mode = this.getQueryParam('gamemode') ? this.getQueryParam('gamemode') : '';
    }

    resetCurrentGameInfo() {
        this.currentGame.name = '';
        this.currentGame.description = '';
    }

    resetGame() {
        this.mapEditService.resetMap();
        if (!(this.currentGame.id === '')) {
            this.resetGameSubscription = this.gameService.getGameById(this.currentGame.id).subscribe((game) => {
                this.currentGame.name = game.name;
                this.currentGame.description = game.description;
            });
        } else {
            this.resetCurrentGameInfo();
        }
    }

    getQueryParam(param: string): string {
        return this.route.snapshot.queryParams[param];
    }

    validateAndSaveGame() {
        this.currentGame.map = this.mapEditService.map;
        this.validateGameSubscription = this.gameService.validateGame(this.currentGame).subscribe({
            next: (response) => {
                if (response.valid) {
                    this.saveOrUpdateGame();
                    this.router.navigate(['/admin']);
                }
            },
            error: (error) => {
                this.snackBar.open("Le jeu n'est pas valide : \n" + error.error.errors, 'Fermer', {
                    duration: 5000,
                });
            },
        });
    }

    saveOrUpdateGame() {
        if (this.currentGame.id === '') {
            this.currentGame.id = this.idService.generateId();
            this.addGameSubscription = this.gameService.addGame(this.currentGame).subscribe(() => {
                this.gameSaved.emit();
            });
        } else {
            this.updateGameSubscription = this.gameService.updateGame(this.currentGame).subscribe(() => {
                this.gameSaved.emit();
            });
        }
    }

    ngOnDestroy() {
        this.addGameSubscription.unsubscribe();
        this.resetGameSubscription.unsubscribe();
        this.getGameByIdSubscription.unsubscribe();
        this.updateGameSubscription.unsubscribe();
        this.validateGameSubscription.unsubscribe();
    }
}
