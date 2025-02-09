import { Injectable, inject } from '@angular/core';
import { Tile, TileTypes } from '@app/interfaces/tile';
import { LARGE_MAP_SIZE, MEDIUM_MAP_SIZE, SMALL_MAP_SIZE } from './constants';

@Injectable({
    providedIn: 'root',
})
export class MapEditService {
    gameService: GameService = inject(GameService);
    map: Tile[] = [];
    isMouseDown: boolean;
    private originalMap: Tile[] = [];
    private mapSize: number;
    private currentMouseButtonDown: number;
    private currentSelectedType: TileTypes;


  map: Tile[] = [];
  private originalMap: Tile[] = [];

  isMouseDown: boolean = false;
  private mapSize: number;

  private currentMouseButtonDown: number;
  private currentSelectedType: TileTypes;

  constructor() {}

  generateDefaultMap(size: number) {
    if (!([SMALL_MAP_SIZE, MEDIUM_MAP_SIZE, LARGE_MAP_SIZE].includes(size))) {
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
    this.originalMap = JSON.parse(JSON.stringify(this.map));
  }

  resetMap() {
    this.map = JSON.parse(JSON.stringify(this.originalMap));
  }

  loadMap(map: Tile[]) {
    this.map = map;
    this.originalMap = JSON.parse(JSON.stringify(map));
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
        }
        else if (this.currentMouseButtonDown === 2 && !tileToChange.hasObject) {
          this.deleteTile(tileToChange);
        }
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
        this.originalMap = JSON.parse(JSON.stringify(this.map));
    }
  }
  private deleteTile(tileToDelete: Tile) {
    tileToDelete.type = TileTypes.GENERIC;
    tileToDelete.image = 'assets/tuile-base.png';
  }
  private changeTileAttributes(tileToChange: Tile) {
    const needsDoorClosed:boolean = this.currentSelectedType === TileTypes.DOOROPEN &&
      tileToChange.type === TileTypes.DOOROPEN;
    const needsDoorOpen:boolean = this.currentSelectedType === TileTypes.DOORCLOSED &&
      tileToChange.type === TileTypes.DOORCLOSED;
    if (needsDoorClosed)
      tileToChange.type = TileTypes.DOORCLOSED;
    else if (needsDoorOpen)
      tileToChange.type = TileTypes.DOOROPEN;
    else
      tileToChange.type = this.currentSelectedType;
    switch (tileToChange.type) {
      case TileTypes.GENERIC:
        tileToChange.image = 'assets/tuile-base.png';
        break;
      case TileTypes.WATER:
        tileToChange.image = 'assets/water.png';
        break;
      case TileTypes.DOOROPEN:
        // Change to opened door image
        tileToChange.image = 'assets/opened-door.png';
        console.log("door opened");
        break;
      case TileTypes.DOORCLOSED:
        tileToChange.image = 'assets/door.png';
        console.log("door closed");
        break;
      case TileTypes.ICE:
        tileToChange.image = 'assets/ice.png';
        break;
      case TileTypes.WALL:
        tileToChange.image = 'assets/wall.png';
        break;
      default:
        break;
    }
}
