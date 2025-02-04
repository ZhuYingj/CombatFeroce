import { DragDropModule } from '@angular/cdk/drag-drop';
import { Component, inject, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatGridListModule } from '@angular/material/grid-list';
import { Tile } from '@app/interfaces/tile';
import { MapEditService } from '@app/services/map-edit.service';
import { TuileComponent } from '../tuile/tuile.component';
import { GameItem } from '@app/interfaces/GameObject';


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

    onDrop(event: DragEvent, tile: Tile) {
        event.preventDefault();
        
        const droppedItemData = event.dataTransfer?.getData('gameItem');
        if (droppedItemData) {
          const droppedItem: GameItem = JSON.parse(droppedItemData);
    
          console.log(`Dropped item: ${droppedItem.name} on tile (${tile.position.x}, ${tile.position.y})`);
    
          tile.object = droppedItem;
          tile.hasObject = true;
          //tile.image = droppedItem.imagePath; 
        }
      }
    onDragOver(event: DragEvent) {
        event.preventDefault();
        event.dataTransfer!.dropEffect = 'move';
      }
    ngOnInit(){
        this.mapEditService.generateDefaultMap(this.mapSize);
        this.map = this.mapEditService.map;
    }
    syncMap(){
        this.map = this.mapEditService.map;
    }
}
