import { DragDropModule } from '@angular/cdk/drag-drop';
import { Component, inject, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatGridListModule } from '@angular/material/grid-list';
import { Tile } from '@app/interfaces/tile';
import { MapEditService } from '@app/services/map-edit.service';
import { TuileComponent } from '../tuile/tuile.component';

import { GameService } from '@app/services/game-services/game.service';
import { EditGameService } from '@app/services/edit-game.service';

@Component({
    selector: 'app-map',
    imports: [MatGridListModule, TuileComponent, DragDropModule, FormsModule],
    templateUrl: './map.component.html',
    styleUrl: './map.component.scss',
})
export class MapComponent {
    @Input() mapSize: number;
    map: Tile[];
    mapEditService: MapEditService = inject(MapEditService);
    gameService: GameService = inject(GameService); 
    editGameService: EditGameService = inject(EditGameService);

    constructor() { }

    ngOnInit() {
        const gameId = this.editGameService.getQueryParam('gameId');
        if(gameId) {
            this.gameService.getGameById(gameId).subscribe((game) => {
                this.map = game.map ?? [];
                this.mapEditService.loadMap(this.map);
            });
        }
        else {
            this.mapEditService.generateDefaultMap(this.mapSize);
            this.map = this.mapEditService.map;
        }
    }

    syncMap() {
        this.map = this.mapEditService.map;
    }
}
