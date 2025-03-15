import { Injectable, inject } from '@angular/core';
import { NB_ITEMS_LARGE_MAP, NB_ITEMS_MEDIUM_MAP, NB_ITEMS_SMALL_MAP } from '@app/constants/map-edit-constants';
import { PathTileImage } from '@app/enums/tile-type-path-enum';
import { GameItem } from '@app/interfaces/game-item';
import { GameService } from '@app/services/game-services/game.service';
import { GameItemTypes } from '@common/enums/game-item-types';
import { MapSize } from '@common/enums/map-size';
import { TileTypes } from '@common/enums/tile-type';
import { Tile } from '@common/interfaces/tile';
import { BehaviorSubject } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class MapEditService {
    isMouseDown: boolean = false;
    gameService: GameService = inject(GameService);
    map: Tile[] = [];
    currentSelectedType: TileTypes;
    placedRandomObjects$ = new BehaviorSubject<number>(0);
    placedStartPoints$ = new BehaviorSubject<number>(0);
    private originalMap: Tile[] = [];
    private mapSize: number;
    private currentMouseButtonDown: number;

    private placedObjects = new Set<number>();

    private maxRandomObjects = 0;
    private placedRandomObjects = 0;

    private maxStartPoints = 0;
    private placedStartPoints = 0;

    setMaxStartPoints(numberOfStartPoints: number) {
        this.maxStartPoints = numberOfStartPoints;
        this.placedStartPoints$.next(this.placedStartPoints);
    }

    getRemainingStartPoints(): number {
        return this.maxStartPoints - this.placedStartPoints;
    }

    setMaxRandomObjects(numberOfRandomObjects: number) {
        this.maxRandomObjects = numberOfRandomObjects;
        this.placedRandomObjects$.next(this.placedRandomObjects);
    }

    getRemainingRandomObjects(): number {
        return this.maxRandomObjects - this.placedRandomObjects;
    }

    calculateNumberOfRandomItems(size: number): number {
        if (size === MapSize.SMALL) {
            return NB_ITEMS_SMALL_MAP;
        } else if (size === MapSize.MEDIUM) {
            return NB_ITEMS_MEDIUM_MAP;
        } else if (size === MapSize.LARGE) {
            return NB_ITEMS_LARGE_MAP;
        }
        return 0;
    }

    markAsPlaced(object: GameItem) {
        object.isPlaced = true;
        this.placedObjects.add(object.id);

        if (object.type === GameItemTypes.RANDOM) {
            if (this.placedRandomObjects < this.maxRandomObjects) {
                this.placedRandomObjects++;
                this.placedRandomObjects$.next(this.placedRandomObjects);
            }
        }
        if (object.type === GameItemTypes.STARTPOINT) {
            if (this.placedStartPoints < this.maxStartPoints) {
                this.placedStartPoints++;
                this.placedStartPoints$.next(this.placedStartPoints);
            }
        }
    }

    unMarkAsPlaced(object: GameItem) {
        object.isPlaced = false;
        this.placedObjects.delete(object.id);

        if (object.type === GameItemTypes.RANDOM) {
            this.placedRandomObjects--;
            this.placedRandomObjects$.next(this.getRemainingRandomObjects());
            this.placedRandomObjects$.next(this.placedRandomObjects);
        }

        if (object.type === GameItemTypes.STARTPOINT) {
            this.placedStartPoints--;
            this.placedRandomObjects$.next(this.getRemainingStartPoints());
            this.placedStartPoints$.next(this.placedStartPoints);
        }
    }

    isMaxObjectPlaced(object: GameItem): boolean {
        if (object.type === GameItemTypes.RANDOM) {
            return this.placedRandomObjects >= this.maxRandomObjects;
        }
        if (object.type === GameItemTypes.STARTPOINT) {
            return this.placedStartPoints >= this.maxStartPoints;
        }
        return this.placedObjects.has(object.id);
    }

    generateDefaultMap(size: number) {
        if (![MapSize.SMALL, MapSize.MEDIUM, MapSize.LARGE].includes(size)) {
            return;
        }
        this.mapSize = size;
        this.map = [];
        for (let row = 0; row < this.mapSize; row++) {
            for (let col = 0; col < this.mapSize; col++) {
                const tile: Tile = {
                    type: TileTypes.GENERIC,
                    position: { x: row, y: col },
                    hasObject: false,
                    image: 'assets/tuile-base.png',
                    id: `${row};${col}`,
                };
                this.map.push(tile);
            }
        }
        this.setMaxRandomObjects(this.calculateNumberOfRandomItems(this.mapSize));
        this.setMaxStartPoints(this.calculateNumberOfRandomItems(this.mapSize));
        this.objectVerification();
        this.originalMap = JSON.parse(JSON.stringify(this.map));
    }

    resetMap() {
        this.map = JSON.parse(JSON.stringify(this.originalMap));
        this.objectVerification();
    }

    objectVerification() {
        this.placedObjects.clear();

        this.placedRandomObjects = 0;
        this.placedStartPoints = 0;

        this.setMaxStartPoints(this.calculateNumberOfRandomItems(this.mapSize));
        this.setMaxRandomObjects(this.calculateNumberOfRandomItems(this.mapSize));

        for (const tile of this.map) {
            if (tile.hasObject && tile.object) {
                this.placedObjects.add(tile.object.id);

                if (tile.object.type === GameItemTypes.RANDOM) {
                    this.placedRandomObjects++;
                }
                if (tile.object.type === GameItemTypes.STARTPOINT) {
                    this.placedStartPoints++;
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

    private deleteTile(tileToDelete: Tile) {
        tileToDelete.type = TileTypes.GENERIC;
        tileToDelete.image = 'assets/tuile-base.png';
    }

    private placeItemBack(tileToPlaceBack: Tile) {
        if (tileToPlaceBack.hasObject && tileToPlaceBack.object) {
            this.unMarkAsPlaced(tileToPlaceBack.object);
            tileToPlaceBack.hasObject = false;
            tileToPlaceBack.object = undefined;
        }
    }

    private changeTileAttributes(tileToChange: Tile) {
        const NEEDS_DOOR_CLOSED: boolean = this.currentSelectedType === TileTypes.DOOR_OPEN && tileToChange.type === TileTypes.DOOR_OPEN;
        const NEEDS_DOOR_OPEN: boolean = this.currentSelectedType === TileTypes.DOOR_CLOSED && tileToChange.type === TileTypes.DOOR_CLOSED;
        if (NEEDS_DOOR_CLOSED) tileToChange.type = TileTypes.DOOR_CLOSED;
        else if (NEEDS_DOOR_OPEN) tileToChange.type = TileTypes.DOOR_OPEN;
        else if (this.currentSelectedType) tileToChange.type = this.currentSelectedType;
        switch (tileToChange.type) {
            case TileTypes.GENERIC:
                tileToChange.image = PathTileImage.BASE;
                break;
            case TileTypes.WATER:
                tileToChange.image = PathTileImage.WATER;
                break;
            case TileTypes.DOOR_OPEN:
                tileToChange.image = PathTileImage.OPENED_DOOR;
                this.placeItemBack(tileToChange);
                break;
            case TileTypes.DOOR_CLOSED:
                tileToChange.image = PathTileImage.CLOSED_DOOR;
                this.placeItemBack(tileToChange);
                break;
            case TileTypes.ICE:
                tileToChange.image = PathTileImage.ICE;
                break;
            case TileTypes.WALL:
                tileToChange.image = PathTileImage.WALL;
                this.placeItemBack(tileToChange);
                break;
            default:
                break;
        }
    }
}
