import { inject, Injectable } from '@angular/core';
import { GameItem } from '@app/interfaces/game-item';
import { MapEditService } from '@app/services/map-edit-services/map-edit.service';
import { TileTypes } from '@common/enums/tile-type';
import { Tile } from '@common/interfaces/tile';

@Injectable({
    providedIn: 'root',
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
        if (event.dataTransfer) {
            event.dataTransfer.effectAllowed = 'move';
        }
    }

    onDrop(event: DragEvent, tile: Tile) {
        event.preventDefault();
        const originTile = event.dataTransfer?.getData('originTile');

        if (originTile) {
            const tileToChange = this.mapEditService.map.find((t) => t.id === originTile);
            if (tileToChange && tileToChange.object) {
                if (tile.type === TileTypes.WALL || tile.type === TileTypes.DOOR_CLOSED || tile.type === TileTypes.DOOR_OPEN || tile.object) {
                    this.mapEditService.unMarkAsPlaced(tileToChange.object);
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
            if (tile.type === TileTypes.WALL || tile.type === TileTypes.DOOR_CLOSED || tile.type === TileTypes.DOOR_OPEN || tile.object) {
                return;
            }
            const droppedItemData = event.dataTransfer?.getData('gameItem');
            if (droppedItemData) {
                const droppedItem: GameItem = JSON.parse(droppedItemData);
                tile.object = droppedItem;
                tile.hasObject = true;
                if (!originTile) this.mapEditService.markAsPlaced(droppedItem);
            }
        }
    }

    onDragOver(event: DragEvent) {
        event.preventDefault();
        if (event.dataTransfer) {
            event.dataTransfer.dropEffect = 'move';
        }
    }
}
