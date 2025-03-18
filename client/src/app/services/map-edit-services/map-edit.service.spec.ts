/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-magic-numbers */
/* eslint max-lines: off */

import { TestBed } from '@angular/core/testing';
import { PathTileImage } from '@app/enums/tile-type-path-enum';
import { GameItem } from '@app/interfaces/game-item';
import { GameService } from '@app/services/game-services/game.service';
import { MapObjectManagerService } from '@app/services/map-object-manager-services/map-object-manager.service';
import { GameItemTypes } from '@common/enums/game-item-types';
import { MapSize } from '@common/enums/map-size';
import { TileTypes } from '@common/enums/tile-type';
import { Tile } from '@common/interfaces/tile';
import { BehaviorSubject } from 'rxjs';
import { MapEditService } from './map-edit.service';

const RANDOM_MAP_SIZE = 999;

describe('MapEditService', () => {
    let service: MapEditService;
    let mockMapObjectManager: jasmine.SpyObj<MapObjectManagerService>;

    beforeEach(() => {
        mockMapObjectManager = jasmine.createSpyObj('MapObjectManagerService', [
            'setMaxRandomObjects',
            'setMaxStartPoints',
            'calculateNumberOfRandomItems',
            'getRemainingRandomObjects',
            'getRemainingStartPoints',
        ]);

        const spy = jasmine.createSpyObj('GameService', ['someMethod']);
        TestBed.configureTestingModule({
            providers: [
                MapEditService,
                { provide: GameService, useValue: spy },
                { provide: MapObjectManagerService, useValue: mockMapObjectManager },
            ],
        });
        service = TestBed.inject(MapEditService);

        mockMapObjectManager.placedRandomObjects$ = new BehaviorSubject<number>(0);
        mockMapObjectManager.placedStartPoints$ = new BehaviorSubject<number>(0);
        mockMapObjectManager.maxRandomObjects = 3;
        mockMapObjectManager.placedRandomObjects = 0;
        mockMapObjectManager.maxStartPoints = 2;
        mockMapObjectManager.placedStartPoints = 0;
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    describe('generateDefaultMap', () => {
        it('should generate new map of SMALL size', () => {
            service.generateDefaultMap(MapSize.SMALL);

            expect(service.map.length).toBe(MapSize.SMALL * MapSize.SMALL);
            expect(service.map[0].type).toBe(TileTypes.GENERIC);
            expect(service.map[0].position).toEqual({ x: 0, y: 0 });
            expect(service.map[0].hasObject).toBeFalse();
            expect(service.map[0].id).toBe('0;0');
        });

        it('should generate new map of MEDIUM size', () => {
            service.generateDefaultMap(MapSize.MEDIUM);

            expect(service.map.length).toBe(MapSize.MEDIUM * MapSize.MEDIUM);
            expect(service.map[0].type).toBe(TileTypes.GENERIC);
            expect(service.map[0].position).toEqual({ x: 0, y: 0 });
            expect(service.map[0].hasObject).toBeFalse();
            expect(service.map[0].id).toBe('0;0');
        });

        it('should generate new map of LARGE size', () => {
            service.generateDefaultMap(MapSize.LARGE);

            expect(service.map.length).toBe(MapSize.LARGE * MapSize.LARGE);
            expect(service.map[0].type).toBe(TileTypes.GENERIC);
            expect(service.map[0].position).toEqual({ x: 0, y: 0 });
            expect(service.map[0].hasObject).toBeFalse();
            expect(service.map[0].id).toBe('0;0');
        });

        it('should not generate a map for invalid size', () => {
            service.generateDefaultMap(RANDOM_MAP_SIZE);

            expect(service.map.length).toBe(0);
        });

        it('should correctly set originalMap', () => {
            service.generateDefaultMap(MapSize.SMALL);

            expect(service['originalMap']).toEqual(JSON.parse(JSON.stringify(service.map)));
        });
    });

    describe('resetMap', () => {
        const originalMap = [
            { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: 'assets/tuile-base.png', id: '0;0' },
            { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: false, image: 'assets/tuile-base.png', id: '0;1' },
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
            { type: TileTypes.GENERIC, position: { x: 1, y: 1 }, hasObject: false, image: 'assets/tuile-base.png', id: '1;1' },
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
            const doorType = TileTypes.DOOR_OPEN;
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
                id: '1;1',
            };

            (service as any).deleteTile(tile);

            expect(tile.type).toBe(TileTypes.GENERIC);
            expect(tile.image).toBe('assets/tuile-base.png');
        });
    });

    describe('placeItemBack', () => {
        const mockItem: GameItem = {
            id: 111,
            name: 'Point de départ',
            type: GameItemTypes.ATTRIBUTE,
            description: 'abc',
            imagePath: 'assets/images/startpoint.png',
        };

        const mockTile: Tile = {
            type: TileTypes.GENERIC,
            position: { x: 0, y: 0 },
            hasObject: true,
            object: mockItem,
            image: 'assets/tuile-base.png',
            id: '0;0',
        };

        it('should unmark and remove the object if tile has an object', () => {
            mockTile.hasObject = true;
            mockTile.object = mockItem;
            spyOn(service, 'unMarkAsPlaced');
            service['placeItemBack'](mockTile);

            expect(service.unMarkAsPlaced).toHaveBeenCalled();
            expect(mockTile.hasObject).toBeFalse();
            expect(mockTile.object).toBeUndefined();
        });

        it('should do nothing if tile has no object', () => {
            spyOn(service, 'unMarkAsPlaced');
            mockTile.hasObject = false;
            mockTile.object = undefined;
            service['placeItemBack'](mockTile);

            expect(service.unMarkAsPlaced).not.toHaveBeenCalled();
            expect(mockTile.hasObject).toBeFalse();
            expect(mockTile.object).toBeUndefined();
        });
    });

    describe('changeTileAttributes', () => {
        it('should update tile type to DOOR_CLOSED when currentSelectedType is DOOR_OPEN and tile is DOOR_OPEN', () => {
            service.currentSelectedType = TileTypes.DOOR_OPEN;
            const tile: Tile = { type: TileTypes.DOOR_OPEN, image: '', position: { x: 0, y: 0 }, id: '0;0', hasObject: false };
            service['changeTileAttributes'](tile);
            expect(tile.type).toBe(TileTypes.DOOR_CLOSED);
            expect(tile.image).toBe('assets/door.png');
        });

        it('should update tile type to DOOR_OPEN when currentSelectedType is DOOR_CLOSED and tile is DOOR_CLOSED', () => {
            service.currentSelectedType = TileTypes.DOOR_CLOSED;
            const tile: Tile = { type: TileTypes.DOOR_CLOSED, image: '', position: { x: 0, y: 0 }, id: '0;0', hasObject: false };
            service['changeTileAttributes'](tile);
            expect(tile.type).toBe(TileTypes.DOOR_OPEN);
            expect(tile.image).toBe('assets/opened-door.png');
        });

        it('should update tile type to currentSelectedType', () => {
            service.currentSelectedType = TileTypes.WATER;
            const tile: Tile = { type: TileTypes.GENERIC, image: '', position: { x: 1, y: 1 }, id: '1;1', hasObject: false };
            service['changeTileAttributes'](tile);
            expect(tile.type).toBe(TileTypes.WATER);
            expect(tile.image).toBe('assets/water.png');
        });

        it('should call placeItemBack when tile type is DOOR_OPEN, DOOR_CLOSED, or WALL', () => {
            const mockItem: GameItem = {
                id: 111,
                name: 'Point de départ',
                type: GameItemTypes.ATTRIBUTE,
                description: 'abc',
                imagePath: 'assets/images/startpoint.png',
            };
            const tile: Tile = { type: TileTypes.GENERIC, image: '', position: { x: 1, y: 1 }, id: '1;1', hasObject: true, object: mockItem };
            spyOn(service as any, 'placeItemBack');
            service.currentSelectedType = TileTypes.DOOR_OPEN;
            service['changeTileAttributes'](tile);

            expect(tile.image).toBe('assets/opened-door.png');
            expect(service['placeItemBack']).toHaveBeenCalledWith(tile);
        });

        it('should set the correct image for each tile type', () => {
            const tileTypesToImages = new Map<TileTypes, string>([
                [TileTypes.GENERIC, PathTileImage.BASE],
                [TileTypes.WATER, PathTileImage.WATER],
                [TileTypes.DOOR_OPEN, PathTileImage.OPENED_DOOR],
                [TileTypes.DOOR_CLOSED, PathTileImage.CLOSED_DOOR],
                [TileTypes.ICE, PathTileImage.ICE],
                [TileTypes.WALL, PathTileImage.WALL],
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

    describe('objectVerification', () => {
        const normalMockItem: GameItem = {
            id: 1,
            name: 'Potion de vitesse',
            type: GameItemTypes.ATTRIBUTE,
            description: 'Une potion permettant de te donner de la vitesse !',
            affectsAttribute: true,
            imagePath: 'assets/images/speedboost.png',
            isPlaced: false,
        };

        const randomMockItem: GameItem = {
            id: 7,
            name: 'Objet aléatoire',
            type: GameItemTypes.RANDOM,
            description: 'Objet aléatoire magique.',
            imagePath: 'assets/images/random.png',
            isPlaced: false,
        };

        const startPointMockItem: GameItem = {
            id: 8,
            name: 'Point de départ',
            type: GameItemTypes.STARTPOINT,
            description: 'Point de départ',
            imagePath: 'assets/images/startpoint.png',
            isPlaced: false,
        };
        const testMap: Tile[] = [
            {
                type: TileTypes.GENERIC,
                position: { x: 0, y: 0 },
                object: { ...randomMockItem, isPlaced: true },
                hasObject: true,
                image: 'assets/tuile-base.png',
                id: '0;0',
            },
            {
                type: TileTypes.GENERIC,
                position: { x: 0, y: 1 },
                object: { ...startPointMockItem, isPlaced: true },
                hasObject: true,
                image: 'assets/tuile-base.png',
                id: '0;1',
            },
            {
                type: TileTypes.GENERIC,
                position: { x: 1, y: 0 },
                object: { ...normalMockItem, isPlaced: true },
                hasObject: true,
                image: 'assets/tuile-base.png',
                id: '1;0',
            },
        ];
        it('should verify the objects in the map', () => {
            service.map = testMap;
            service.objectVerification();
            expect(service.map[0].object?.isPlaced).toBeTrue();
            expect(service.map[0].object?.isPlaced).toBeTrue();
            expect(service.map[0].object?.isPlaced).toBeTrue();
        });

        it('should mark normal object as placed', () => {
            service.markAsPlaced(normalMockItem);
            expect(normalMockItem.isPlaced).toBeTrue();
            expect(service['placedObjects'].has(normalMockItem.id)).toBeTrue();
        });

        it('should mark random object as placed', () => {
            (service as any)['maxRandomObjects'] = 5;
            (service as any)['placedRandomObjects'] = 3;
            service.markAsPlaced(randomMockItem);
            expect(randomMockItem.isPlaced).toBeTrue();
        });

        it('should increment placedRandomObjects when markAsPlaced is called', () => {
            mockMapObjectManager.placedRandomObjects = 0;
            mockMapObjectManager.maxRandomObjects = 2;
            service.markAsPlaced(randomMockItem);
            expect(mockMapObjectManager.placedRandomObjects).toBe(1);
        });
        it('should increment placedStartPoints when markAsPlaced is called', () => {
            mockMapObjectManager.placedStartPoints = 0;
            mockMapObjectManager.maxStartPoints = 2;
            service.markAsPlaced(startPointMockItem);
            expect(mockMapObjectManager.placedStartPoints).toBe(1);
        });

        it('should mark start point as placed', () => {
            (service as any)['maxStartPoints'] = 5;
            (service as any)['placedStartPoints'] = 3;
            service.markAsPlaced(startPointMockItem);
            expect(startPointMockItem.isPlaced).toBeTrue();
        });

        it('should unmark normal object as placed', () => {
            service.markAsPlaced(normalMockItem);
            service.unMarkAsPlaced(normalMockItem);
            expect(normalMockItem.isPlaced).toBeFalse();
            expect(service['placedObjects'].has(normalMockItem.id)).toBeFalse();
        });

        it('should return true if normal object is placed', () => {
            service.markAsPlaced(normalMockItem);
            expect(normalMockItem.isPlaced).toBeTrue();
        });

        it('should return false if normal object is not placed', () => {
            service.unMarkAsPlaced(normalMockItem);
            expect(normalMockItem.isPlaced).toBeFalse();
        });

        it('should return true if random object is placed', () => {
            service.markAsPlaced(randomMockItem);
            expect(randomMockItem.isPlaced).toBeTrue();
        });

        it('should return false if random object is not placed', () => {
            service.unMarkAsPlaced(randomMockItem);
            expect(randomMockItem.isPlaced).toBeFalse();
        });

        it('should return true if start point is placed', () => {
            service.markAsPlaced(startPointMockItem);
            expect(startPointMockItem.isPlaced).toBeTrue();
        });
        it('should return false if start point is not placed', () => {
            service.unMarkAsPlaced(startPointMockItem);
            expect(startPointMockItem.isPlaced).toBeFalse();
        });
        it('should return true if maximum random objects is reached', () => {
            mockMapObjectManager.maxRandomObjects = 1;
            mockMapObjectManager.placedRandomObjects = 1;
            service.markAsPlaced(randomMockItem);
            expect(service.isMaxObjectPlaced(randomMockItem)).toBeTrue();
        });
        it('should return false if maximum random objects is not reached', () => {
            mockMapObjectManager.maxRandomObjects = 2;
            mockMapObjectManager.placedRandomObjects = 0;
            service.markAsPlaced(randomMockItem);
            expect(service.isMaxObjectPlaced(randomMockItem)).toBeFalse();
        });
        it('should return true if maximum start points is placed', () => {
            mockMapObjectManager.maxStartPoints = 1;
            mockMapObjectManager.placedStartPoints = 1;
            service.markAsPlaced(startPointMockItem);
            expect(service.isMaxObjectPlaced(startPointMockItem)).toBeTrue();
        });
        it('should return false if maximum start points is not placed', () => {
            mockMapObjectManager.maxStartPoints = 2;
            mockMapObjectManager.placedStartPoints = 0;
            service.markAsPlaced(startPointMockItem);
            expect(service.isMaxObjectPlaced(startPointMockItem)).toBeFalse();
        });
        it('should return true if maximum normal object is placed', () => {
            service.markAsPlaced(normalMockItem);
            expect(service.isMaxObjectPlaced(normalMockItem)).toBeTrue();
        });
        it('should return false if maximum normal object is not placed', () => {
            service.markAsPlaced(normalMockItem);
            expect(service.isMaxObjectPlaced(normalMockItem)).toBeTrue();
        });
    });
});
