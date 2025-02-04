import { HttpClient } from '@angular/common/http';
import { Component, Input, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MapComponent } from '@app/components/map/map.component';
import { ToolboxComponent } from '@app/components/toolbox/toolbox.component';
import { Game } from '@app/interfaces/game';
import { GameService } from '@app/services/game-services/game.service';
import { ObjectToolbarComponent } from './../../components/object-toolbar/object-toolbar.component';
import { ActivatedRoute } from '@angular/router';
import { Map } from '@app/interfaces/map';

@Component({
    selector: 'app-edit-page',
    templateUrl: './edit-page.component.html',
    styleUrls: ['./edit-page.component.scss'],
    imports: [ToolboxComponent, MapComponent, ObjectToolbarComponent, FormsModule],
})
export class EditPageComponent implements OnInit {
    @Input() gameName: string;
    @Input() gameDescription: string;
    @Input() gameMode: string;
    @Input() gameSize: string;

    currentTile: string;
    currentGame: Game;

    constructor(
        private http: HttpClient,
        private route: ActivatedRoute,
    ) {}

    ngOnInit() {
        const gamemode = this.route.snapshot.queryParamMap.get('gamemode');
        const gamesize = this.route.snapshot.queryParamMap.get('gamesize');
        console.log(gamemode ? gamemode : 'no gamemode query'); // null if none
        console.log(gamesize ? gamesize : 'no gamesize query');
        const gameName = this.route.snapshot.queryParamMap.get('gameName');
        this.gameName = gameName ? gameName : '';
        const gameDescription = this.route.snapshot.queryParamMap.get('gameDescription');
        this.gameDescription = gameDescription ? gameDescription : '';
    }

    selectTile(tile: string) {
        this.currentTile = tile;
        console.log(`current selected tile: ${this.currentTile}`);
    }

    saveGame() {
        // ajouter le parametre game:GAME
        const gameService = new GameService(this.http);
        const game: Game = {
            name: this.gameName,
            size: this.gameSize,
            mode: this.gameMode,
            description: this.gameDescription,
            isVisible: false,
            lastModified: new Date(),
            imageUrl: '..\\..\\..\\assets\\jeu7.png',
            id: '7', // a changer
            nStartPoints: 6,
        };

        if (game.description === undefined || game.description === '') {
            alert('La description du jeu ne peut pas être vide.');
        } else if (game.size === 'Small' && game.nStartPoints !== 2) {
            alert('Le nombre de points de départ pour un jeu de taille Small doit être de 2.');
        } else if (game.size === 'Medium' && game.nStartPoints !== 4) {
            alert('Le nombre de points de départ pour un jeu de taille Medium doit être de 4.');
        } else if (game.size === 'Large' && game.nStartPoints !== 6) {
            alert('Le nombre de points de départ pour un jeu de taille Large doit être de 6.');
        } else {
            gameService.addGame(game).subscribe((response) => {
                //* change the param to currentGame
                console.log(response);
            });
            alert('Le jeu a été sauvegardé.');
            window.location.href = './#/admin';
        }
    }

    showMode(mode: string) {
        // pour deboggage
        console.log(`Game mode: ${mode}`);
    }

    showName(name: string) {
        // pour deboggage
        console.log(`Game name: ${name}`);
        console.log(this.currentGame.name);
    }

    // pour debogage
    validateMap() {
        const gameService = new GameService(this.http);
        const mapInstance: Map = {
            width: 10,
            height: 10,
            tiles: Array.from({ length: 10 }, () =>
                Array.from({ length: 10 }, () => ({
                    id: '',
                    position: { x: 0, y: 0 },
                    hasObject: false,
                    image: '/assets/tuile-base.png',
                    type: 'generic',
                })),
            ),
        };
        const gameInstance: Game = {
            name: this.gameName,
            size: this.gameSize,
            mode: this.gameMode,
            description: this.gameDescription,
            isVisible: false,
            lastModified: new Date(),
            imageUrl: '..\\..\\..\\assets\\jeu7.png',
            id: '7', // a changer
            nStartPoints: 6,
            map: mapInstance,
        };
        gameService.validateMap(gameInstance).subscribe((response) => {
            console.log('Response from validate-Map: ');
            console.log(response);
        });
    }
}
