import { TestBed } from '@angular/core/testing';
import { MapSize } from '@app/interfaces/game';
import { Tile, TileTypes } from '@app/interfaces/tile';
import { MapEditService } from './map-edit.service';
import { GameItem, GameItemTypes } from '@app/interfaces/game-item';
import { GameService } from './game-services/game.service';


describe('MapEditService', () => {
  let service: MapEditService;


  beforeEach(() => {
    const spy = jasmine.createSpyObj('GameService', ['someMethod']);
    TestBed.configureTestingModule({
      providers: [
        MapEditService,
        { provide: GameService, useValue: spy }
      ]
    });
    service = TestBed.inject(MapEditService);

  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('generateDefaultMap', () => {
    it('should generate new map of SMALL size', () => {
      service.generateDefaultMap(MapSize.SMALL);

      expect(service.map.length).toBe(10*10);
      expect(service.map[0].type).toBe(TileTypes.GENERIC);
      expect(service.map[0].position).toEqual({ x: 0, y: 0 });
      expect(service.map[0].hasObject).toBeFalse();
      expect(service.map[0].id).toBe('0;0');
    });

    it('should generate new map of MEDIUM size', () => {
      service.generateDefaultMap(MapSize.MEDIUM);
      
      expect(service.map.length).toBe(15*15);
      expect(service.map[0].type).toBe(TileTypes.GENERIC);
      expect(service.map[0].position).toEqual({ x: 0, y: 0 });
      expect(service.map[0].hasObject).toBeFalse();
      expect(service.map[0].id).toBe('0;0');
    });

    it('should generate new map of LARGE size', () => {
      service.generateDefaultMap(MapSize.LARGE);
      
      expect(service.map.length).toBe(20*20);
      expect(service.map[0].type).toBe(TileTypes.GENERIC);
      expect(service.map[0].position).toEqual({ x: 0, y: 0 });
      expect(service.map[0].hasObject).toBeFalse();
      expect(service.map[0].id).toBe('0;0');
    });

    it('should not generate a map for invalid size', () => {
      service.generateDefaultMap(999);

      expect(service.map.length).toBe(0); 
    });

    it('should call setMaxRandomObjects and setMaxStartPoints', () => {
      spyOn(service, 'setMaxRandomObjects');
      spyOn(service, 'setMaxStartPoints');

      service.generateDefaultMap(MapSize.MEDIUM);

      expect(service.setMaxRandomObjects).toHaveBeenCalled();
      expect(service.setMaxStartPoints).toHaveBeenCalled();
    });

    it('should correctly set originalMap', () => {
      service.generateDefaultMap(MapSize.SMALL);

      expect(service['originalMap']).toEqual(JSON.parse(JSON.stringify(service.map)));
    });
  });

  describe('resetMap', () => {
    const originalMap = [
      { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: 'assets/tuile-base.png', id: '0;0' },
      { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: false, image: 'assets/tuile-base.png', id: '0;1' }
    ];
    
    it('should reset map to a deep copy of originalMap', () => {

      service['originalMap'] = JSON.parse(JSON.stringify(originalMap));
      service.map = [{ type: TileTypes.WALL, position: { x: 0, y: 0 }, hasObject: true, image: 'assets/tuile-wall.png', id: '0;0' }];
      service.resetMap();
      expect(service.map).toEqual(originalMap);
    });

    it('should call objectVerification method', () => {
      spyOn(service, 'objectVerification');
      service['originalMap'] = JSON.parse(JSON.stringify(originalMap));
      service.map = [{ type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: true, image: 'assets/tuile-wall.png', id: '0;0' }];
      service.resetMap();
      expect(service.objectVerification).toHaveBeenCalled();
    });
  });

  describe('loadMap', () => {
    const testMap: Tile[] = [
      { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: 'assets/tuile-base.png', id: '0;0' },
      { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: false, image: 'assets/tuile-base.png', id: '0;1' },
      { type: TileTypes.GENERIC, position: { x: 1, y: 0 }, hasObject: false, image: 'assets/tuile-base.png', id: '1;0' },
      { type: TileTypes.GENERIC, position: { x: 1, y: 1 }, hasObject: false, image: 'assets/tuile-base.png', id: '1;1' }
    ];

    it('should set the map to the provided map', () => {
      service.loadMap(testMap);
      expect(service.map).toEqual(testMap);
    });

    it('should calculate mapSize correctly', () => {
      service.loadMap(testMap);
      expect(service['mapSize']).toBe(Math.sqrt(service.map.length));
    });

    it('should call objectVerification method', () => {
      spyOn(service, 'objectVerification');
      service.loadMap(testMap);
      expect(service.objectVerification).toHaveBeenCalled();
    });
  });

  describe('onMouseDown', () => {
    it('should set currentMouseButtonDown to event value and isMouseDown to 0 or 2', () => {
      service.onMouseDown(0);
      expect(service['currentMouseButtonDown']).toBe(0);
      expect(service.isMouseDown).toBeTrue();

      service.onMouseDown(2);
      expect(service['currentMouseButtonDown']).toBe(2);
      expect(service.isMouseDown).toBeTrue();
    });

    it('should not change currentMouseButtonDown or isMouseDown for any other button', () => {
      service['currentMouseButtonDown'] = -1;
      service.isMouseDown = false;

      service.onMouseDown(1);
      expect(service['currentMouseButtonDown']).toBe(-1);
      expect(service.isMouseDown).toBeFalse();

      service.onMouseDown(3);
      expect(service['currentMouseButtonDown']).toBe(-1);
      expect(service.isMouseDown).toBeFalse();
    });
  });

  describe('onSelectedComponentChange', () => {
    it('should set currentSelectedType to the selected component', () => {
      const selectedType = TileTypes.WALL;
      service.onSelectedComponentChange(selectedType);
      expect(service.currentSelectedType).toBe(selectedType);
    });

    it('should update currentSelectedType for different TileTypes', () => {
      const wallType = TileTypes.WALL;
      const doorType = TileTypes.DOOROPEN;
      service.onSelectedComponentChange(wallType);
      expect(service.currentSelectedType).toBe(wallType);

      service.onSelectedComponentChange(doorType);
      expect(service.currentSelectedType).toBe(doorType);
    });
  });

  describe('changeTile', () => {
    let mockTile: Tile;
    beforeEach(() => {
      mockTile = {
        type: TileTypes.WALL,
        position: { x: 0, y: 0 },
        hasObject: false,
        id: '0;0',
        image: 'assets/tuile-wall.png',
      };
      service.map = [mockTile];
    });

    it('should change the selected tile when left mouse button is clicked', () => {
      service.isMouseDown = true;
      service['currentMouseButtonDown'] = 0;
      service.currentSelectedType = TileTypes.ICE;
      service.changeTile('0;0');
      expect(service.map[0].type).toBe(TileTypes.ICE);
    });

    it('should delete the tile when right mouse button is clicked and tile has no object', () => {
      service.isMouseDown = true;
      service['currentMouseButtonDown'] = 2;
      service.changeTile('0;0'); 
      expect(service.map[0].type).toBe(TileTypes.GENERIC);
    });

    it('should not delete the tile when right mouse button is clicked and tile has an object', () => {
      mockTile.hasObject = true; 
      service.isMouseDown = true;
      service['currentMouseButtonDown'] = 2; 
      service.changeTile('0;0');

      expect(service.map[0].type).toBe(TileTypes.WALL);
    });

    it('should not perform any action if tile is not found', () => {
      const initialMap = service.map;
      service.isMouseDown = true;
      service.currentSelectedType = TileTypes.GENERIC;
      service['currentMouseButtonDown'] = 2; 
      service.changeTile('fakeTile');

      expect(service.map).toEqual(initialMap);
    });
  });
  describe('deleteTile', () => {
    it('should reset the tile to GENERIC type and base image', () => {
      const tile: Tile = {
        type: TileTypes.WALL,
        position: { x: 1, y: 1 },
        hasObject: true,
        image: 'assets/tuile-wall.png',
        id: '1;1'
      };
  
      (service as any).deleteTile(tile);
  
      expect(tile.type).toBe(TileTypes.GENERIC);
      expect(tile.image).toBe('assets/tuile-base.png');
    });
  });

  describe('placeItemBack', () => {
    const mockItem: GameItem = { 
      id: 111,
      name: "Point de départ",
      type: GameItemTypes.ATTRIBUTE,
      description: "abc",
      imagePath: "assets/images/startpoint.png",
    };

    const mockTile: Tile = {
      type: TileTypes.GENERIC,
      position: { x: 0, y: 0 },
      hasObject: true,
      object: mockItem,
      image: 'assets/tuile-base.png',
      id: '0;0'
    };
    
    it('should unmark and remove the object if tile has an object', () => {
      mockTile.hasObject= true;
      mockTile.object = mockItem;
      spyOn(service, 'unmarkAsPlaced');
      service['placeItemBack'](mockTile);
      
      expect(service.unmarkAsPlaced).toHaveBeenCalled();
      expect(mockTile.hasObject).toBeFalse();
      expect(mockTile.object).toBeUndefined();
    });

    it('should do nothing if tile has no object', () => {
      spyOn(service, 'unmarkAsPlaced');
      mockTile.hasObject = false;
      mockTile.object = undefined;
      service['placeItemBack'](mockTile);
  
      expect(service.unmarkAsPlaced).not.toHaveBeenCalled();
      expect(mockTile.hasObject).toBeFalse();
      expect(mockTile.object).toBeUndefined();
    });
  });

  describe('changeTileAttributes', () => {
    it('should update tile type to DOORCLOSED when currentSelectedType is DOOROPEN and tile is DOOROPEN', () => {
      service.currentSelectedType = TileTypes.DOOROPEN;
      const tile: Tile = { type: TileTypes.DOOROPEN, image: '', position: { x: 0, y: 0 }, id: '0;0', hasObject: false };
      service['changeTileAttributes'](tile);
      expect(tile.type).toBe(TileTypes.DOORCLOSED);
      expect(tile.image).toBe('assets/door.png');
    });

    it('should update tile type to DOOROPEN when currentSelectedType is DOORCLOSED and tile is DOORCLOSED', () => {
      service.currentSelectedType = TileTypes.DOORCLOSED;
      const tile: Tile = { type: TileTypes.DOORCLOSED, image: '', position: { x: 0, y: 0 }, id: '0;0', hasObject: false };
      service['changeTileAttributes'](tile);
      expect(tile.type).toBe(TileTypes.DOOROPEN);
      expect(tile.image).toBe('assets/opened-door.png');
    });

    it('should update tile type to currentSelectedType', () => {
      service.currentSelectedType = TileTypes.WATER;
      const tile: Tile = { type: TileTypes.GENERIC, image: '', position: { x: 1, y: 1 }, id: '1;1', hasObject: false };
      service['changeTileAttributes'](tile);
      expect(tile.type).toBe(TileTypes.WATER);
      expect(tile.image).toBe('assets/water.png');
    });

    it('should call placeItemBack when tile type is DOOROPEN, DOORCLOSED, or WALL', () => {
      const mockItem: GameItem = { 
        id: 111,
        name: "Point de départ",
        type: GameItemTypes.ATTRIBUTE,
        description: "abc",
        imagePath: "assets/images/startpoint.png",
      };
      const tile: Tile = { type: TileTypes.GENERIC, image: '', position: { x: 1, y: 1 }, id: '1;1', hasObject: true, object: mockItem };
      spyOn(service as any, 'placeItemBack');
      service.currentSelectedType = TileTypes.DOOROPEN;
      service['changeTileAttributes'](tile);
  
      expect(tile.image).toBe('assets/opened-door.png');
      expect(service['placeItemBack']).toHaveBeenCalledWith(tile);
    });

    it('should set the correct image for each tile type', () => {
      const tileTypesToImages = new Map<TileTypes, string>([
        [TileTypes.GENERIC, 'assets/tuile-base.png'],
        [TileTypes.WATER, 'assets/water.png'],
        [TileTypes.DOOROPEN, 'assets/opened-door.png'],
        [TileTypes.DOORCLOSED, 'assets/door.png'],
        [TileTypes.ICE, 'assets/ice.png'],
        [TileTypes.WALL, 'assets/wall.png'],
      ]);
  
      tileTypesToImages.forEach((expectedImage, tileType) => {
        service.currentSelectedType = tileType;
        const tile: Tile = { type: TileTypes.GENERIC, image: '', position: { x: 2, y: 2 }, id: '2;2', hasObject: false };
        service['changeTileAttributes'](tile);
        expect(tile.type).toBe(tileType);
        expect(tile.image).toBe(expectedImage);
      });
    });

    it('should not change the tile image for an invalid tile type', () => {
      service.currentSelectedType = 'INVALID' as TileTypes;
      const tile: Tile = { type: TileTypes.GENERIC, image: 'assets/tuile-base.png', position: { x: 3, y: 3 }, id: '3;3', hasObject: false };
      service['changeTileAttributes'](tile);
      expect(tile.image).toBe('assets/tuile-base.png');
      expect(tile.type).toBe(service.currentSelectedType);
    });
  });
});
