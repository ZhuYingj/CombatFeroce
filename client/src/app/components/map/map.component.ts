import { DragDropModule } from '@angular/cdk/drag-drop';
import { Component, inject, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatGridListModule } from '@angular/material/grid-list';
import { Tile } from '@app/interfaces/tile';
import { MapEditService } from '@app/services/map-edit.service';
import { TuileComponent } from '../tuile/tuile.component';

@Component({
    selector: 'app-map',
    imports: [MatGridListModule, TuileComponent, DragDropModule, FormsModule],
    templateUrl: './map.component.html',
    styleUrl: './map.component.scss',
})
export class MapComponent {
    @Input() mapSize: number;
    @Input() mapId: string;

    map: Tile[];
    mapEditService: MapEditService = inject(MapEditService);

    ngOnInit() {
        if(this.mapSize) {
            this.mapEditService.generateDefaultMap(this.mapSize);
        }
        else if(this.mapId){
            this.mapEditService.gameService.getGameById(this.mapId).subscribe((game) => {
                this.map = game.map;
            });
        }
        this.map = this.mapEditService.map;
    }

    syncMap() {
        this.map = this.mapEditService.map;
    }
}
