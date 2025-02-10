import { DragDropModule } from '@angular/cdk/drag-drop';
import { Component, inject, Input, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatGridListModule } from '@angular/material/grid-list';
import { Tile } from '@app/interfaces/tile';
import { DragDropService } from '@app/services/drag-drop.service';
import { MapEditService } from '@app/services/map-edit.service';
import { TuileComponent } from '../tuile/tuile.component';

import { EditGameService } from '@app/services/edit-game.service';
import { GameService } from '@app/services/game-services/game.service';
import { GameItem } from '@app/interfaces/game-item';


@Component({
    selector: 'app-map',
    imports: [MatGridListModule, TuileComponent, DragDropModule, FormsModule],
    templateUrl: './map.component.html',
    styleUrl: './map.component.scss',
})
export class MapComponent implements OnInit {
    @Input() mapSize: number;
    @Input() mapId: string;

    map: Tile[];
    mapEditService: MapEditService = inject(MapEditService);
    gameService: GameService = inject(GameService);
    editGameService: EditGameService = inject(EditGameService);
    dragDropService: DragDropService = inject(DragDropService);

    ngOnInit() {
        if (this.mapId) {
            this.mapEditService.gameService.getGameById(this.mapId).subscribe((game) => {
                this.mapEditService.loadMap(game.map);
                this.map = this.mapEditService.map;
                console.log(game.map);
            });
        } else if (this.mapSize) {
            this.mapEditService.generateDefaultMap(this.mapSize);
            this.map = this.mapEditService.map;
        }
    }

    syncMap() {
        this.map = this.mapEditService.map;
    }

    handleTileDelete(object: GameItem) {
        console.log("Deleting object:", object.name);
        this.mapEditService.unmarkAsPlaced(object);
    }

}

