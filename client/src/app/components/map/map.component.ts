import { DragDropModule } from '@angular/cdk/drag-drop';
import { Component, inject, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatGridListModule } from '@angular/material/grid-list';
import { Tile } from '@app/interfaces/tile';
import { MapEditService } from '@app/services/map-edit.service';
import { TuileComponent } from '../tuile/tuile.component';
import { DragDropService } from '@app/services/drag-drop.service';


@Component({
    selector: 'app-map',
    imports: [MatGridListModule, TuileComponent, DragDropModule, FormsModule],
    templateUrl: './map.component.html',
    styleUrl: './map.component.scss',
})
export class MapComponent {

    


    @Input()
    mapSize: number;


    map: Tile[];
    

    mapEditService: MapEditService = inject(MapEditService);
    dragDropService: DragDropService = inject(DragDropService);

    
    ngOnInit(){
        this.mapEditService.generateDefaultMap(this.mapSize);
        this.map = this.mapEditService.map;
    }
    syncMap(){
        this.map = this.mapEditService.map;
    }
}
