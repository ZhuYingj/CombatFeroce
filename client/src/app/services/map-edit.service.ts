import { Injectable, OnInit, inject } from '@angular/core';
import { Tile, TileTypes } from '@app/interfaces/tile';
import { LARGE_MAP_SIZE, MEDIUM_MAP_SIZE, SMALL_MAP_SIZE } from './constants';
// import { Size } from '@app/interfaces/game';  
import { GameService } from './game-services/game.service';

@Injectable({
  providedIn: 'root'
})
export class MapEditService implements OnInit {
  gameService: GameService = inject(GameService); 

  map: Tile[] = [];
  private originalMap: Tile[] = [];

  isMouseDown: boolean;
  private mapSize: number;
  
  private currentMouseButtonDown: number;
  private currentSelectedType: TileTypes;
  constructor() {}

  // initializeMap(size: Size) { 
  //   // this.gemeService.getGameById()
  // }
  ngOnInit() {
    this.loadMap(this.map);
  }


  generateMap(id : string) {
    // if (this.gameService.getGameById(id)) {
    //   this.gameService.getGameById(id).subscribe((game) => {
    //     this.map = game.map ?? [];
    //     this.originalMap = JSON.parse(JSON.stringify(game.map));
    //   });
    // }
  }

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
    console.log('map de mapEditService:');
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
    console.log(this.currentMouseButtonDown);
    console.log(this.isMouseDown);
    if (this.isMouseDown) {
      const tileToChange = this.map.find((tile) => tile.id === $event);
      if (tileToChange) {
        if (this.currentMouseButtonDown === 0) {
          this.changeTileAttributes(tileToChange);
        }
        else if (this.currentMouseButtonDown === 2) {
          this.deleteTile(tileToChange);
        }
      }

    }
  }
  private deleteTile(tileToDelete: Tile) {
    tileToDelete.type = TileTypes.GENERIC;
    tileToDelete.image = 'assets/tuile-base.png';
  }
  private changeTileAttributes(tileToChange: Tile) {
    const needsDoorClosed = this.currentSelectedType === TileTypes.DOOROPEN &&
      tileToChange.type === TileTypes.DOOROPEN;
    const needsDoorOpen = this.currentSelectedType === TileTypes.DOORCLOSED &&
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
        tileToChange.image = 'assets/door.png';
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
}
