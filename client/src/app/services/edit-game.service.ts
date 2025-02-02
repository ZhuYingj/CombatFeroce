import { Injectable, } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Game } from '@app/interfaces/game';
import { Map } from '@app/interfaces/map';
import { GameService } from '@app/services/game-services/game.service';
import { IdService } from '@app/services/id.service';
import { Router } from '@angular/router';

@Injectable({
    providedIn: 'root'
})
export class EditGameService {
    currentGame: Game = {
        name: '',
        size: 0,
        mode: '',
        description: '',
        isVisible: false,
        lastModified: new Date(),
        imageUrl: '',
        id: '',
        nStartPoints: 0,
        map: undefined,
    };
    gameMode: string;
    gameSize: number;
    gameId: string;

    constructor(
        private route: ActivatedRoute,
        private gameService: GameService,
        private idService: IdService,
        private router: Router
    ) {}

    initializeEditPage() {
        const gamemode = this.getQueryParam('gamemode');
        this.currentGame.mode = gamemode ? gamemode : '';
        const gamesize = Number(this.getQueryParam('gamesize'));
        this.currentGame.size = gamesize ? gamesize : 0;
        const gameId = this.getQueryParam('gameId');
        this.currentGame.id = gameId ? gameId : '';

        if (!(this.currentGame.id === '')) {
            this.gameService.getGameById(this.currentGame.id).subscribe((game) => {
                this.currentGame = game;
            })
        };
    }

    getQueryParam(param: string): string {
        return this.route.snapshot.queryParams[param];
    }

    validateMap() { //changer le nom pour save map
        if (this.currentGame.id === '') {
            this.currentGame.id = this.idService.generateId();
        }

        // pour deboggage
        const mapInstance: Map = {
            width: 10,
            height: 10,
            tiles: Array.from({ length: 10 }, () => Array.from({ length: 10 }, () => ({
                id: '',
                position: { x: 0, y: 0 },
                hasObject: false,
                image: '/assets/tuile-base.png',
                type: 'generic'
            })))
        };
        this.currentGame.map = mapInstance;
        // fin deboggage

        this.gameService.validateMap(this.currentGame).subscribe((response) => {
            console.log(response);
        });

        this.router.navigate(['/admin']);
    }
}