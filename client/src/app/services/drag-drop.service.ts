import { inject, Injectable } from '@angular/core';
import { GameItem } from '@app/interfaces/game-item';
import { Tile } from '@app/interfaces/tile';
import { MapEditService } from './map-edit.service';

@Injectable({
  providedIn: 'root'
})
export class DragDropService {

  currentDraggedItem: GameItem | null = null;
  
  mapEditService: MapEditService = inject(MapEditService);

  onDragStart(event: DragEvent, item: GameItem) {
      if (item.isPlaced) { 
      event.preventDefault();
      return;
    }

    this.currentDraggedItem = item;
    event.dataTransfer?.setData('gameItem', JSON.stringify(item)); 
    event.dataTransfer!.effectAllowed = 'move';
  }

  onDrop(event: DragEvent, tile: Tile) { //static?
    event.preventDefault();
    if (tile.hasObject) {
      return; 
    };
    const droppedItemData = event.dataTransfer?.getData('gameItem');
      if (droppedItemData) {
        const droppedItem: GameItem = JSON.parse(droppedItemData);
      
        console.log(`Dropped item: ${droppedItem.name} on tile (${tile.position.x}, ${tile.position.y})`);
      
        tile.object = droppedItem;
        tile.hasObject = true;
        this.mapEditService.markAsPlaced(droppedItem);
      }
  }
  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.dataTransfer!.dropEffect = 'move';
  }
  constructor() { }
}
