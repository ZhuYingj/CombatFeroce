// import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { MapComponent } from '@app/components/map/map.component';
import { ToolboxComponent } from '@app/components/toolbox/toolbox.component';
import { Game } from '@app/interfaces/game';
import { Map } from '@app/interfaces/map';
import { GameService } from '@app/services/game-services/game.service';
import { ObjectToolbarComponent } from '../../components/object-toolbar/object-toolbar.component';
import { IdService } from '@app/services/id.service';

@Component({
    selector: 'app-edit-page',
    templateUrl: './edit-page.component.html',
    styleUrls: ['./edit-page.component.scss'],
    imports: [ToolboxComponent, MapComponent, ObjectToolbarComponent, FormsModule],
})
export class EditPageComponent implements OnInit {
    currentTile: string;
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
    ) {}

    ngOnInit() {
        const gamemode = this.route.snapshot.queryParamMap.get('gamemode');
        this.currentGame.mode = gamemode ? gamemode : '';
        const gamesize = Number(this.route.snapshot.queryParamMap.get('gamesize'));
        this.currentGame.size = gamesize ? gamesize : 0;
        const gameId = this.route.snapshot.queryParamMap.get('gameId');
        this.gameId = gameId ? gameId : '';

        if (!(this.gameId === '')) {
            this.gameService.getGameById(this.gameId).subscribe((game) => {
            this.currentGame = game;
            console.log(this.currentGame);
        })}
    }

    selectTile(tile: string) {
        this.currentTile = tile;
        console.log(`current selected tile: ${this.currentTile}`);
    }

    validateMap() { //changer le nom pour save map
        if (this.gameId === '') {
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

        this.gameService.validateMap(this.currentGame).subscribe((response) => {
            console.log(response);
        });

        window.location.href = './#/admin';
    }
}
