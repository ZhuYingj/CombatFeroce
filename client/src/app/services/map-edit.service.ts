import { Injectable, inject } from '@angular/core';
import { GameItem, GameItemTypes } from '@app/interfaces/game-item';
import { Tile, TileTypes } from '@app/interfaces/tile';
import { BehaviorSubject } from 'rxjs';
import { LARGE_MAP_SIZE, MEDIUM_MAP_SIZE, SMALL_MAP_SIZE } from './constants';
import { GameService } from './game-services/game.service';

@Injectable({
    providedIn: 'root',
})
export class MapEditService {
    isMouseDown: boolean = false;
    gameService: GameService = inject(GameService);
    map: Tile[] = [];
    private originalMap: Tile[] = [];
    private mapSize: number;
    private currentMouseButtonDown: number;
    currentSelectedType: TileTypes;

    private placedObjects = new Set<number>();

    private maxRandomObjects = 0;
    private placedRandomObjects = 0;

    private maxStartPoints = 0; 
    private placedStartPoints = 0;

    placedRandomObjects$ = new BehaviorSubject<number>(0);
    placedStartPoints$ = new BehaviorSubject<number>(0);

    setMaxStartPoints(numberOfStartPoints: number) {
        this.maxStartPoints=this.calculateNumberOfRandomItems(this.mapSize);
        this.placedStartPoints$.next(this.placedStartPoints);
    }

    getRemainingStartPoints(): number {
        return this.maxStartPoints - this.placedStartPoints;
    }

    setMaxRandomObjects(numberOfRandomObjects: number) {
        this.maxRandomObjects=this.calculateNumberOfRandomItems(this.mapSize);
        this.placedRandomObjects$.next(this.placedRandomObjects); 
    }


    getRemainingRandomObjects(): number {
        return this.maxRandomObjects - this.placedRandomObjects;
    }

    calculateNumberOfRandomItems(size: number): number {
        if (size === 10) {
            return 2;
        } else if (size === 15) {
            return 4;
        } else {
            return 6;
        }
    }

    markAsPlaced(object: GameItem) {
        object.isPlaced = true;
        this.placedObjects.add(object.id);
        console.log("Object placed:", object.name);
        console.log(this.maxRandomObjects);
        console.log(this.maxStartPoints);

        if (object.type === GameItemTypes.RANDOM) {
            if (this.placedRandomObjects < this.maxRandomObjects) {
                this.placedRandomObjects++;
                this.placedRandomObjects$.next(this.placedRandomObjects);
                console.log("Remaining random objects:", this.getRemainingRandomObjects());
            } else {
                console.log("Can't place more random objects");
            }
        }
        if (object.type === GameItemTypes.STARTPOINT) {
            if (this.placedStartPoints < this.maxStartPoints) {
                this.placedStartPoints++;
                this.placedStartPoints$.next(this.placedStartPoints);
                console.log("Remaining start points:", this.getRemainingStartPoints());
            } else {
                console.log("Can't place more start points");
            }
        }
    }

    unmarkAsPlaced(object: GameItem) {
        object.isPlaced = false;
        this.placedObjects.delete(object.id);
        console.log("Object removed:", object.name);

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

    isObjectPlaced(object: GameItem): boolean {
        if (object.type === GameItemTypes.RANDOM) {
            return this.placedRandomObjects >= this.maxRandomObjects; 
        }
        if (object.type === GameItemTypes.STARTPOINT) {
            return this.placedStartPoints >= this.maxStartPoints; 
        }
        return this.placedObjects.has(object.id);
    }

    generateDefaultMap(size: number) {
        if (![SMALL_MAP_SIZE, MEDIUM_MAP_SIZE, LARGE_MAP_SIZE].includes(size)) {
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

    objectVerification (){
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
        this.mapSize= Math.sqrt(map.length);
        this.objectVerification();
        console.log(map);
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

    private placeItemBack(tileToPlaceBack : Tile){
        if (tileToPlaceBack.hasObject && tileToPlaceBack.object) {
            this.unmarkAsPlaced(tileToPlaceBack.object);
            tileToPlaceBack.hasObject = false;
            tileToPlaceBack.object = undefined;
        }
    }

    private changeTileAttributes(tileToChange: Tile) {
        const needsDoorClosed: boolean = this.currentSelectedType === TileTypes.DOOROPEN && tileToChange.type === TileTypes.DOOROPEN;
        const needsDoorOpen: boolean = this.currentSelectedType === TileTypes.DOORCLOSED && tileToChange.type === TileTypes.DOORCLOSED;
        if (needsDoorClosed) tileToChange.type = TileTypes.DOORCLOSED;
        else if (needsDoorOpen) tileToChange.type = TileTypes.DOOROPEN;
        else tileToChange.type = this.currentSelectedType;
        switch (tileToChange.type) {
            case TileTypes.GENERIC:
                tileToChange.image = 'assets/tuile-base.png';
                break;
            case TileTypes.WATER:
                tileToChange.image = 'assets/water.png';
                break;
            case TileTypes.DOOROPEN:
                tileToChange.image = 'assets/opened-door.png';
                this.placeItemBack(tileToChange);
                break;
            case TileTypes.DOORCLOSED:
                tileToChange.image = 'assets/door.png';
                this.placeItemBack(tileToChange);
                break;
            case TileTypes.ICE:
                tileToChange.image = 'assets/ice.png';
                break;
            case TileTypes.WALL:
                tileToChange.image = 'assets/wall.png';
                this.placeItemBack(tileToChange);
                break;
            default:
                break;
        }
    }
}

