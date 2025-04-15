import { Injectable, inject } from '@angular/core';
import { PathTileImage } from '@app/enums/tile-type-path-enum';
import { GameItem } from '@common/interfaces/game-item';
import { MapObjectManagerService } from '@app/services/map-object-manager-services/map-object-manager.service';
import { GameItemTypes } from '@common/enums/game-item-types';
import { MapSize } from '@common/enums/map-size';
import { TileTypes } from '@common/enums/tile-type';
import { Tile } from '@common/interfaces/tile';

@Injectable({
    providedIn: 'root',
})
export class MapEditService {
    isMouseDown: boolean = false;
    mapObjectManager: MapObjectManagerService = inject(MapObjectManagerService);
    map: Tile[] = [];
    currentSelectedType: TileTypes;

    private originalMap: Tile[] = [];
    private mapSize: number;
    private currentMouseButtonDown: number;

    private placedObjects = new Set<number>();

    generateDefaultMap(size: number) {
        if (![MapSize.Small, MapSize.Medium, MapSize.Large].includes(size)) {
            return;
        }
        this.mapSize = size;
        this.map = [];
        for (let row = 0; row < this.mapSize; row++) {
            for (let col = 0; col < this.mapSize; col++) {
                const tile: Tile = {
                    type: TileTypes.Generic,
                    position: { x: row, y: col },
                    hasObject: false,
                    image: PathTileImage.Base,
                    id: `${row};${col}`,
                    visited: false,
                };
                this.map.push(tile);
            }
        }
        this.mapObjectManager.setMaxRandomObjects(this.mapObjectManager.calculateNumberOfRandomItems(this.mapSize));
        this.mapObjectManager.setMaxStartPoints(this.mapObjectManager.calculateNumberOfRandomItems(this.mapSize));
        this.objectVerification();
        this.originalMap = JSON.parse(JSON.stringify(this.map));
    }

    resetMap() {
        this.map = JSON.parse(JSON.stringify(this.originalMap));
        this.objectVerification();
    }

    objectVerification() {
        this.placedObjects.clear();

        this.mapObjectManager.placedRandomObjects = 0;
        this.mapObjectManager.placedStartPoints = 0;

        this.mapObjectManager.setMaxStartPoints(this.mapObjectManager.calculateNumberOfRandomItems(this.mapSize));
        this.mapObjectManager.setMaxRandomObjects(this.mapObjectManager.calculateNumberOfRandomItems(this.mapSize));

        for (const tile of this.map) {
            if (tile.hasObject && tile.object) {
                this.placedObjects.add(tile.object.id);

                if (tile.object.type === GameItemTypes.Random) {
                    this.mapObjectManager.placedRandomObjects++;
                }
                if (tile.object.type === GameItemTypes.StartPoint) {
                    this.mapObjectManager.placedStartPoints++;
                }
            }
        }
    }

    loadMap(map: Tile[]) {
        this.map = map;
        this.originalMap = JSON.parse(JSON.stringify(map));
        this.mapSize = Math.sqrt(map.length);
        this.objectVerification();
    }

    onMouseDown($event: number) {
        if ($event === 0 || $event === 2) {
            this.currentMouseButtonDown = $event;
            this.isMouseDown = true;
        }
    }

    onSelectedComponentChange(selectedComponent: TileTypes) {
        this.currentSelectedType = selectedComponent;
    }

    changeTile($event: string) {
        if (this.isMouseDown) {
            const tileToChange = this.map.find((tile) => tile.id === $event);
            if (tileToChange) {
                if (this.currentMouseButtonDown === 0) {
                    this.changeTileAttributes(tileToChange);
                } else if (this.currentMouseButtonDown === 2 && !tileToChange.hasObject) {
                    this.deleteTile(tileToChange);
                }
            }
        }
    }

    markAsPlaced(object: GameItem) {
        object.isPlaced = true;
        this.placedObjects.add(object.id);

        if (object.type === GameItemTypes.Random) {
            if (this.mapObjectManager.placedRandomObjects < this.mapObjectManager.maxRandomObjects) {
                this.mapObjectManager.placedRandomObjects++;
                this.mapObjectManager.placedRandomObjects$.next(this.mapObjectManager.placedRandomObjects);
            }
        }
        if (object.type === GameItemTypes.StartPoint) {
            if (this.mapObjectManager.placedStartPoints < this.mapObjectManager.maxStartPoints) {
                this.mapObjectManager.placedStartPoints++;
                this.mapObjectManager.placedStartPoints$.next(this.mapObjectManager.placedStartPoints);
            }
        }
    }

    unMarkAsPlaced(object: GameItem) {
        object.isPlaced = false;
        this.placedObjects.delete(object.id);

        if (object.type === GameItemTypes.Random) {
            if (this.mapObjectManager.placedRandomObjects > 0) {
                this.mapObjectManager.placedRandomObjects--;
                this.mapObjectManager.placedRandomObjects$.next(this.mapObjectManager.getRemainingRandomObjects());
            }
        }

        if (object.type === GameItemTypes.StartPoint) {
            if (this.mapObjectManager.placedStartPoints > 0) {
                this.mapObjectManager.placedStartPoints--;
                this.mapObjectManager.placedRandomObjects$.next(this.mapObjectManager.getRemainingStartPoints());
            }
        }
    }

    isMaxObjectPlaced(object: GameItem): boolean {
        if (object.type === GameItemTypes.Random) {
            return this.mapObjectManager.placedRandomObjects >= this.mapObjectManager.maxRandomObjects;
        }
        if (object.type === GameItemTypes.StartPoint) {
            return this.mapObjectManager.placedStartPoints >= this.mapObjectManager.maxStartPoints;
        }
        return this.placedObjects.has(object.id);
    }
    private deleteTile(tileToDelete: Tile) {
        tileToDelete.type = TileTypes.Generic;
        tileToDelete.image = PathTileImage.Base;
    }

    private placeItemBack(tileToPlaceBack: Tile) {
        if (tileToPlaceBack.hasObject && tileToPlaceBack.object) {
            this.unMarkAsPlaced(tileToPlaceBack.object);
            tileToPlaceBack.hasObject = false;
            tileToPlaceBack.object = undefined;
        }
    }

    private changeTileAttributes(tileToChange: Tile) {
        const NEEDS_DOOR_CLOSED: boolean = this.currentSelectedType === TileTypes.DoorOpen && tileToChange.type === TileTypes.DoorOpen;
        const NEEDS_DOOR_OPEN: boolean = this.currentSelectedType === TileTypes.DoorClosed && tileToChange.type === TileTypes.DoorClosed;
        if (NEEDS_DOOR_CLOSED) tileToChange.type = TileTypes.DoorClosed;
        else if (NEEDS_DOOR_OPEN) tileToChange.type = TileTypes.DoorOpen;
        else if (this.currentSelectedType) tileToChange.type = this.currentSelectedType;
        switch (tileToChange.type) {
            case TileTypes.Generic:
                tileToChange.image = PathTileImage.Base;
                break;
            case TileTypes.Water:
                tileToChange.image = PathTileImage.Water;
                break;
            case TileTypes.DoorOpen:
                tileToChange.image = PathTileImage.OpenedDoor;
                tileToChange.doorUsed = false;
                this.placeItemBack(tileToChange);
                break;
            case TileTypes.DoorClosed:
                tileToChange.image = PathTileImage.ClosedDoor;
                tileToChange.doorUsed = false;
                this.placeItemBack(tileToChange);
                break;
            case TileTypes.Ice:
                tileToChange.image = PathTileImage.Ice;
                break;
            case TileTypes.Wall:
                tileToChange.image = PathTileImage.Wall;
                this.placeItemBack(tileToChange);
                break;
            default:
                break;
        }
    }
}
