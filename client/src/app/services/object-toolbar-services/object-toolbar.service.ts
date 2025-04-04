import { inject, Injectable } from '@angular/core';
import { GameItem } from '@app/interfaces/game-item';
import { DragDropService } from '@app/services/drag-drop-services/drag-drop.service';
import { MapEditService } from '@app/services/map-edit-services/map-edit.service';
import { GameItemTypes } from '@common/enums/game-item-types';
import { Point } from '@common/interfaces/point';
import { Tile } from '@common/interfaces/tile';

const MAX_ITEM_COUNT = 8;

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

    position: Point;

    currentDescription: string | null = null;

    items: GameItem[] = [
        //+2 en rapidite, -1 vie 
        {
            id: 1,
            name: 'Potion de vitesse',
            type: GameItemTypes.Attribute,
            description: 'Une potion permettant de te donner de la vitesse!',
            affectsAttribute: true,
            imagePath: 'assets/items/potion.png',
        },
        //+2 de defense, - 1 rapidite 
        {
            id: 2,
            name: 'Bouclier',
            type: GameItemTypes.Attribute,
            description: 'Un bouclier permettant de te défendre contre tes ennemis!',
            affectsAttribute: true,
            imagePath: 'assets/items/shield.png',
        },
        //si le gars contre lequel tu te bat a plus de victoires que toi , je te rajoute 1 attaque
        {
            id: 3,
            name: 'Clé magique',
            type: GameItemTypes.Condition,
            description: 'Une clé magique pour accéder aux portes de tes ennemis!',
            imagePath: 'assets/items/key.png',
        },
        // si t sur leau, ta +2 dattaque 
        {
            id: 4,
            name: 'Épée',
            type: GameItemTypes.Condition,
            description: 'Une épee permettant de combattre tes ennemis!',
            imagePath: 'assets/items/sword.png',
        },

        // si tu tombe sur cet objet, ta tuile deau vaut pour 0 et pas 2 
        {
            id: 5,
            name: 'Crystal de pouvoir',
            type: GameItemTypes.Functionality,
            description: 'Un crystal permettant de bouster ton pouvoir!',
            imagePath: 'assets/items/crystal.png',
        },
        // si tu tombe sur lobjet tu rajoute une tentative devasion 
        {
            id: 6,
            name: 'Piège',
            type: GameItemTypes.Functionality,
            description: 'Un piège permettant de capturer tes ennemis!',
            imagePath: 'assets/items/trap.png',
        },
        {
            id: 7,
            name: 'Objet aléatoire',
            type: GameItemTypes.Random,
            description: 'Objet aléatoire magique',
            imagePath: 'assets/items/random.png',
        },
        {
            id: 8,
            name: 'Point de départ',
            type: GameItemTypes.StartPoint,
            description: 'Point de départ',
            imagePath: 'assets/items/spawnpoint.png',
        },
    ];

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

        this.mapEditService.unMarkAsPlaced(droppedItem);

        const originTileId = event.dataTransfer?.getData('originTile');
        if (originTileId) {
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
            this.flag = {
                id: 9,
                name: 'Drapeau',
                type: GameItemTypes.Flag,
                description: 'Le drapeau pour le mode CTF',
                imagePath: 'assets/items/flag.png',
            };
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
