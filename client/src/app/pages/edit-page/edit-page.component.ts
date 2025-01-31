// import { HttpClient } from '@angular/common/http';
import { Component, Input, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MapComponent } from '@app/components/map/map.component';
import { ToolboxComponent } from '@app/components/toolbox/toolbox.component';
import { Game } from '@app/interfaces/game';
import { GameService } from '@app/services/game-services/game.service';
import { ObjectToolbarComponent } from '../../components/object-toolbar/object-toolbar.component';
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-edit-page',
    templateUrl: './edit-page.component.html',
    styleUrls: ['./edit-page.component.scss'],
    imports: [ToolboxComponent, MapComponent, ObjectToolbarComponent, FormsModule],
})
export class EditPageComponent implements OnInit {
    currentTile: string;
    currentGame: Game;

    constructor(
        // private http: HttpClient,
        private route: ActivatedRoute,
        private gameService: GameService,
    ) {}

    gamemode:string;
    gamesize:number;
    ngOnInit() {
        this.gamemode = this.route.snapshot.queryParamMap.get('gamemode') || '';
        this.gamesize = Number(this.route.snapshot.queryParamMap.get('gamesize')) || 10;
    }

    // @Input() set gameName(name: string) {
    //     if (this.currentGame) {
    //         this.currentGame.name = name;
    //     }
    // }

    @Input() gameName: string;
    @Input() gameDescription: string;
    @Input() gameMode: string;
    @Input() gameSize: string;
    @Input() gameSize1: number;


    ngOnInit() {
        this.gameMode = this.route.snapshot.queryParamMap.get('gamemode') || '';
        this.gameSize = this.route.snapshot.queryParamMap.get('gamesize') || '';
        this.gameSize1 = Number(this.route.snapshot.queryParamMap.get('gamesize')) || 0;
        console.log(this.gameMode ? this.gameMode : 'no gamemode query'); // null if none
        console.log(this.gameSize ? this.gameSize : 'no gamesize query');
    }

    // ngOnChanges() {
    //     if (this.currentGame) {
    //         this.currentGame.name = this.gameName;
    //         this.currentGame.description = this.gameDescription;
    //         this.currentGame.mode = this.gameMode;
    //         this.currentGame.size = this.gameSize;
    //     }
    // }

    selectTile(tile: string) {
        this.currentTile = tile;
        console.log(`current selected tile: ${this.currentTile}`);
    }

    // pour deboggage
    saveGame() {
        // ajouter le parametre game:GAME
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
        //TODO : faire les verifications cot'e serveur 
        if (game.description === undefined || game.description === '') {
            alert('La description du jeu ne peut pas être vide.');
        } else if (game.size === 'Small' && game.nStartPoints !== 2) {
            alert('Le nombre de points de départ pour un jeu de taille Small doit être de 2.');
        } else if (game.size === 'Medium' && game.nStartPoints !== 4) {
            alert('Le nombre de points de départ pour un jeu de taille Medium doit être de 4.');
        } else if (game.size === 'Large' && game.nStartPoints !== 6) {
            alert('Le nombre de points de départ pour un jeu de taille Large doit être de 6.');
        } else {
            this.gameService.addGame(game).subscribe((response) => {
                //* change the param to currentGame
                console.log(response);
            });
            alert('Le jeu a été sauvegardé.');
            window.location.href = './#/admin';
        }
    }

    // pour deboggage
    showMode(mode: string) {
        console.log(`Game mode: ${mode}`);
    }

    // pour deboggage
    showName(name: string) {
        console.log(`Game name: ${name}`);
        console.log(this.currentGame.name);
    }
}
