import { Injectable } from '@angular/core';
import { GameItem } from '@app/interfaces/GameObject';
import { Tile } from '@app/interfaces/tile';

@Injectable({
  providedIn: 'root'
})
export class DragDropService {
  currentDraggedItem: GameItem | null = null;
  onDragStart(event: DragEvent, item: GameItem) {
    
    this.currentDraggedItem = item;
    event.dataTransfer?.setData('gameItem', JSON.stringify(item)); 
    event.dataTransfer!.effectAllowed = 'move';
  }
  onDrop(event: DragEvent, tile: Tile) { //static?
    event.preventDefault();
    const droppedItemData = event.dataTransfer?.getData('gameItem');
      if (droppedItemData) {
        const droppedItem: GameItem = JSON.parse(droppedItemData);
      
        console.log(`Dropped item: ${droppedItem.name} on tile (${tile.position.x}, ${tile.position.y})`);
      
        tile.object = droppedItem;
        tile.hasObject = true;
      }
  }
  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.dataTransfer!.dropEffect = 'move';
  }
  constructor() { }
}
