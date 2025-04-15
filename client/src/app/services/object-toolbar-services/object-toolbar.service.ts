import { inject, Injectable } from '@angular/core';
import { MAX_ITEM_COUNT } from '@app/constants/map-edit-constants';
import { DragDropService } from '@app/services/drag-drop-services/drag-drop.service';
import { MapEditService } from '@app/services/map-edit-services/map-edit.service';
import { FLAG, ITEMS } from '@common/constants/items';
import { GameItemTypes } from '@common/enums/game-item-types';
import { GameItem } from '@common/interfaces/game-item';
import { Tile } from '@common/interfaces/tile';

@Injectable({
    providedIn: 'root',
})
export class ObjectToolbarService {
    draggedItem: GameItem;
    maxItemCount: number = MAX_ITEM_COUNT;

    dragDropService: DragDropService = inject(DragDropService);
    mapEditService: MapEditService = inject(MapEditService);

    placedObjects = new Set<number>();
    numberOfObjects: number = 0;

    remainingRandomObjects = 0;

    numberOfStartPoints: number = 0;
    remainingStartPoints = 0;

    gameItemTypes = GameItemTypes;

    flag: GameItem | null = null;

    gameMode: string = '';
    mapSize: number = 0;

    currentDescription: string | null = null;

    items: GameItem[] = ITEMS;

    onDragStart(event: DragEvent, item: GameItem, originTile: Tile | undefined = undefined) {
        if (this.placedObjects.has(item.id)) {
            event.preventDefault();
        } else {
            this.dragDropService.onDragStart(event, item, originTile);
        }
    }
    onDropToolbar(event: DragEvent) {
        event.preventDefault();
        const droppedItemData = event.dataTransfer?.getData('gameItem');
        if (!droppedItemData) return;
        const droppedItem: GameItem = JSON.parse(droppedItemData);

        const originTileId = event.dataTransfer?.getData('originTile');
        if (originTileId) {
            this.mapEditService.unMarkAsPlaced(droppedItem);
            const originTile = this.mapEditService.map.find((t) => t.id === originTileId);
            if (originTile) {
                originTile.hasObject = false;
                originTile.object = undefined;
            }
        }
    }

    generateFlag() {
        const hasFlag = this.items.find((item) => item.name === 'Drapeau');
        if (!hasFlag) {
            this.flag = FLAG;
            this.items.push(this.flag);
        }
    }

    isCaptureTheFlagMode(): boolean {
        return this.gameMode === 'ctf';
    }

    addStartPoint() {
        const startPoint: GameItem = {
            id: this.maxItemCount++,
            name: 'Start Point',
            type: GameItemTypes.StartPoint,
            description: 'Possible start point',
            imagePath: 'assets/items/startpoint.png',
        };

        this.numberOfStartPoints++;
        this.items = [...this.items, startPoint];
    }

    showDescription(item: GameItem) {
        this.currentDescription = item.description;
    }
    hideDescription() {
        this.currentDescription = null;
    }
}
