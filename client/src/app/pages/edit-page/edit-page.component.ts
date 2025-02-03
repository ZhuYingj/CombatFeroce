// import { HttpClient } from '@angular/common/http';
import { Component, Input, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MapComponent } from '@app/components/map/map.component';
import { ToolboxComponent } from '@app/components/toolbox/toolbox.component';
import { Game, Size } from '@app/interfaces/game';
import { GameService } from '@app/services/game-services/game.service';
import { ObjectToolbarComponent } from '../../components/object-toolbar/object-toolbar.component';
import { ActivatedRoute } from '@angular/router';
import { MapEditService } from '@app/services/map-edit.service';


@Component({
    selector: 'app-edit-page',
    templateUrl: './edit-page.component.html',
    styleUrls: ['./edit-page.component.scss'],
    imports: [ToolboxComponent, MapComponent, ObjectToolbarComponent, FormsModule],
})
export class EditPageComponent implements OnInit {
    currentTile: string;
    currentGame: Game;


    mapEditService: MapEditService = inject(MapEditService);

    constructor(
        // private http: HttpClient,
        private route: ActivatedRoute,
        private gameService: GameService,
    ) {}

    private gameMode: string;
    protected gameSize: Size;
    ngOnInit() {
        this.gameMode = this.route.snapshot.queryParamMap.get('gamemode') || '';
        this.gameSize = Number(this.route.snapshot.queryParamMap.get('gamesize')) || 10;
    }

    @Input() gameName: string;
    @Input() gameDescription: string;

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
        console
        if (game.description === undefined || game.description === '') {
            alert('La description du jeu ne peut pas être vide.');
        } else if (game.size === Size.SMALL && game.nStartPoints !== 2) {
            alert('Le nombre de points de départ pour un jeu de taille Small doit être de 2.');
        } else if (game.size === Size.MEDIUM && game.nStartPoints !== 4) {
            alert('Le nombre de points de départ pour un jeu de taille Medium doit être de 4.');
        } else if (game.size === Size.LARGE && game.nStartPoints !== 6) {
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

    resetGame() {
        this.mapEditService.resetMap();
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
