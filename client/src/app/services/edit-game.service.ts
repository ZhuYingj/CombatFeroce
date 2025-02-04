import { Injectable, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Game, Size } from '@app/interfaces/game';
import { GameService } from '@app/services/game-services/game.service';
import { IdService } from '@app/services/id.service';
import { MapEditService } from './map-edit.service';


@Injectable({
    providedIn: 'root'
})
export class EditGameService {

    mapEditService = inject(MapEditService);

    currentGame: Game = {
        name: '',
        size: Size.SMALL,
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

    constructor(
        private route: ActivatedRoute,
        private gameService: GameService,
        private idService: IdService,
        private router: Router
    ) {}

    initializeEditPage() {
        this.resetCurrentGame();
        this.setGamePropertiesFromQueryParams();
        if (!(this.currentGame.id === '')) {
            this.gameService.getGameById(this.currentGame.id).subscribe((game) => {
                this.currentGame = game;
                if (this.currentGame.map) {
                    console.log('j ai la bonne map dans edit-game.service:', this.currentGame.map);
                    this.mapEditService.loadMap(this.currentGame.map);
                }
            })
        };
    }

    setGamePropertiesFromQueryParams() {
        this.currentGame.id = this.getQueryParam('gameId') ? this.getQueryParam('gameId') : '';
        this.currentGame.size = parseInt(this.getQueryParam('gamesize')) ? parseInt(this.getQueryParam('gamesize')) : 0;
        this.currentGame.mode = this.getQueryParam('gamemode') ? this.getQueryParam('gamemode') : '';
    }

    resetCurrentGame() {
        this.currentGame.name = '';
        this.currentGame.description = '';
    }

    getQueryParam(param: string): string {
        return this.route.snapshot.queryParams[param];
    }

    validateMap() {
        this.gameService.validateGameAttributes(this.currentGame).subscribe({
            next: (response) => {
                if (response.valid) {
                    this.saveMap();
                }
            },
            error: (error) => {
                console.log(error.error.errors.message);
                alert('Le jeu n\'est pas valide : \n' + error.error.errors);
            }
        });

    }

    saveMap() { //changer le nom pour save map
        if (this.currentGame.id === '') {
            this.currentGame.id = this.idService.generateId();
        }

        // // pour deboggage cree un map de tiles
        // let map: Tile [] = [];
        // for (let i = 0; i < this.currentGame.size; i++) {
        //     for (let j = 0; j < this.currentGame.size; j++) {
        //         let tile: Tile = {
        //             id:  `${i};${j}`,
        //             type: TileTypes.ICE,
        //             position: {x: i, y: j},
        //             hasObject: false,
        //             image: '/assets/ice.png'
        //         };
        //         map.push(tile);
        //     }
        // }
        // fin deboggage
        this.currentGame.map = this.mapEditService.map;
        this.gameService.addGame(this.currentGame).subscribe((response) => {
            console.log(response);
        });

        this.router.navigate(['/admin']).then(() => {
            // window.location.reload();
        });
    }
}