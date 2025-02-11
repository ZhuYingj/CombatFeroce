import { inject, Injectable } from '@angular/core';
import { GameItem } from '@app/interfaces/game-item';
import { Tile, TileTypes } from '@app/interfaces/tile';
import { MapEditService } from './map-edit.service';

@Injectable({
  providedIn: 'root'
})
export class DragDropService {

  currentDraggedItem: GameItem | null = null;
  
  mapEditService: MapEditService = inject(MapEditService);

  onDragStart(event: DragEvent, item: GameItem, originTile: Tile | undefined = undefined) {
    this.currentDraggedItem = item;
    event.dataTransfer?.setData('gameItem', JSON.stringify(item)); 
    if (originTile) {
      event.dataTransfer?.setData('originTile', originTile.id);
    }
    event.dataTransfer!.effectAllowed = 'move';
  }
  
  onDrop(event: DragEvent, tile: Tile) {
    event.preventDefault();
    const originTile = event.dataTransfer?.getData('originTile');
    if (originTile) {
      const tileToChange = this.mapEditService.map.find(tile => tile.id === originTile);
      if (tileToChange && tileToChange.object) {
        if (tile.type === TileTypes.WALL || tile.type === TileTypes.DOORCLOSED ||
          tile.type === TileTypes.DOOROPEN || tile.object) {
          this.mapEditService.unmarkAsPlaced(tileToChange.object);
          tileToChange.hasObject = false;
          tileToChange.object = undefined;
        } else {
          const droppedItemData = event.dataTransfer?.getData('gameItem');
          if (droppedItemData) {
            const droppedItem: GameItem = JSON.parse(droppedItemData);
            tile.object = droppedItem;
            tile.hasObject = true;
            tileToChange.hasObject = false;
            tileToChange.object = undefined;
          }
        }
      }
    } else {
      if (tile.type === TileTypes.WALL || tile.type === TileTypes.DOORCLOSED ||
        tile.type === TileTypes.DOOROPEN || tile.object) {
        return;
      }
      const droppedItemData = event.dataTransfer?.getData('gameItem');
        if (droppedItemData) {
          const droppedItem: GameItem = JSON.parse(droppedItemData);
          tile.object = droppedItem;
          tile.hasObject = true;
          if (!originTile)
            this.mapEditService.markAsPlaced(droppedItem);
        }
      }
  }
  
  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.dataTransfer!.dropEffect = 'move';
  }
  constructor() { }
}
