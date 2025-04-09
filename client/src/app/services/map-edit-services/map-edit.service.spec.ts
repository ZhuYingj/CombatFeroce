/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-magic-numbers */
/* eslint max-lines: off */

import { TestBed } from '@angular/core/testing';
import { PathTileImage } from '@app/enums/tile-type-path-enum';
import { GameItem } from '@common/interfaces/game-item';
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
        it('should generate new map of Small size', () => {
            service.generateDefaultMap(MapSize.Small);

            expect(service.map.length).toBe(MapSize.Small * MapSize.Small);
            expect(service.map[0].type).toBe(TileTypes.Generic);
            expect(service.map[0].position).toEqual({ x: 0, y: 0 });
            expect(service.map[0].hasObject).toBeFalse();
            expect(service.map[0].id).toBe('0;0');
        });

        it('should generate new map of Medium size', () => {
            service.generateDefaultMap(MapSize.Medium);

            expect(service.map.length).toBe(MapSize.Medium * MapSize.Medium);
            expect(service.map[0].type).toBe(TileTypes.Generic);
            expect(service.map[0].position).toEqual({ x: 0, y: 0 });
            expect(service.map[0].hasObject).toBeFalse();
            expect(service.map[0].id).toBe('0;0');
        });

        it('should generate new map of Large size', () => {
            service.generateDefaultMap(MapSize.Large);

            expect(service.map.length).toBe(MapSize.Large * MapSize.Large);
            expect(service.map[0].type).toBe(TileTypes.Generic);
            expect(service.map[0].position).toEqual({ x: 0, y: 0 });
            expect(service.map[0].hasObject).toBeFalse();
            expect(service.map[0].id).toBe('0;0');
        });

        it('should not generate a map for invalid size', () => {
            service.generateDefaultMap(RANDOM_MAP_SIZE);

            expect(service.map.length).toBe(0);
        });

        it('should correctly set originalMap', () => {
            service.generateDefaultMap(MapSize.Small);

            expect(service['originalMap']).toEqual(JSON.parse(JSON.stringify(service.map)));
        });
    });

    describe('resetMap', () => {
        const originalMap = [
            { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: 'assets/tuile-base.png', id: '0;0' },
            { type: TileTypes.Generic, position: { x: 0, y: 1 }, hasObject: false, image: 'assets/tuile-base.png', id: '0;1' },
        ];

        it('should reset map to a deep copy of originalMap', () => {
            service['originalMap'] = JSON.parse(JSON.stringify(originalMap));
            service.map = [{ type: TileTypes.Wall, position: { x: 0, y: 0 }, hasObject: true, image: 'assets/tuile-wall.png', id: '0;0' }];
            service.resetMap();
            expect(service.map).toEqual(originalMap);
        });

        it('should call objectVerification method', () => {
            spyOn(service, 'objectVerification');
            service['originalMap'] = JSON.parse(JSON.stringify(originalMap));
            service.map = [{ type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: true, image: 'assets/tuile-wall.png', id: '0;0' }];
            service.resetMap();
            expect(service.objectVerification).toHaveBeenCalled();
        });
    });

    describe('loadMap', () => {
        const testMap: Tile[] = [
            { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: 'assets/tuile-base.png', id: '0;0' },
            { type: TileTypes.Generic, position: { x: 0, y: 1 }, hasObject: false, image: 'assets/tuile-base.png', id: '0;1' },
            { type: TileTypes.Generic, position: { x: 1, y: 0 }, hasObject: false, image: 'assets/tuile-base.png', id: '1;0' },
            { type: TileTypes.Generic, position: { x: 1, y: 1 }, hasObject: false, image: 'assets/tuile-base.png', id: '1;1' },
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
            const selectedType = TileTypes.Wall;
            service.onSelectedComponentChange(selectedType);
            expect(service.currentSelectedType).toBe(selectedType);
        });

        it('should update currentSelectedType for different TileTypes', () => {
            const wallType = TileTypes.Wall;
            const doorType = TileTypes.DoorOpen;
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
                type: TileTypes.Wall,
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
            service.currentSelectedType = TileTypes.Ice;
            service.changeTile('0;0');
            expect(service.map[0].type).toBe(TileTypes.Ice);
        });

        it('should delete the tile when right mouse button is clicked and tile has no object', () => {
            service.isMouseDown = true;
            service['currentMouseButtonDown'] = 2;
            service.changeTile('0;0');
            expect(service.map[0].type).toBe(TileTypes.Generic);
        });

        it('should not delete the tile when right mouse button is clicked and tile has an object', () => {
            mockTile.hasObject = true;
            service.isMouseDown = true;
            service['currentMouseButtonDown'] = 2;
            service.changeTile('0;0');

            expect(service.map[0].type).toBe(TileTypes.Wall);
        });

        it('should not perform any action if tile is not found', () => {
            const initialMap = service.map;
            service.isMouseDown = true;
            service.currentSelectedType = TileTypes.Generic;
            service['currentMouseButtonDown'] = 2;
            service.changeTile('fakeTile');

            expect(service.map).toEqual(initialMap);
        });
    });
    describe('deleteTile', () => {
        it('should reset the tile to Generic type and base image', () => {
            const tile: Tile = {
                type: TileTypes.Wall,
                position: { x: 1, y: 1 },
                hasObject: true,
                image: 'assets/tuile-wall.jpg',
                id: '1;1',
            };

            (service as any).deleteTile(tile);

            expect(tile.type).toBe(TileTypes.Generic);
            expect(tile.image).toBe('assets/tiles/generic.jpg');
        });
    });

    describe('placeItemBack', () => {
        const mockItem: GameItem = {
            id: 111,
            name: 'Point de départ',
            type: GameItemTypes.Attribute,
            description: 'abc',
            imagePath: 'assets/items/startpoint.png',
        };

        const mockTile: Tile = {
            type: TileTypes.Generic,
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
        it('should update tile type to DoorClosed when currentSelectedType is DoorOpen and tile is DoorOpen', () => {
            service.currentSelectedType = TileTypes.DoorOpen;
            const tile: Tile = { type: TileTypes.DoorOpen, image: '', position: { x: 0, y: 0 }, id: '0;0', hasObject: false };
            service['changeTileAttributes'](tile);
            expect(tile.type).toBe(TileTypes.DoorClosed);
            expect(tile.image).toBe('assets/tiles/door.jpg');
        });

        it('should update tile type to DoorOpen when currentSelectedType is DoorClosed and tile is DoorClosed', () => {
            service.currentSelectedType = TileTypes.DoorClosed;
            const tile: Tile = { type: TileTypes.DoorClosed, image: '', position: { x: 0, y: 0 }, id: '0;0', hasObject: false };
            service['changeTileAttributes'](tile);
            expect(tile.type).toBe(TileTypes.DoorOpen);
            expect(tile.image).toBe('assets/tiles/opened-door.jpg');
        });

        it('should update tile type to currentSelectedType', () => {
            service.currentSelectedType = TileTypes.Water;
            const tile: Tile = { type: TileTypes.Generic, image: '', position: { x: 1, y: 1 }, id: '1;1', hasObject: false };
            service['changeTileAttributes'](tile);
            expect(tile.type).toBe(TileTypes.Water);
            expect(tile.image).toBe('assets/tiles/water.jpg');
        });

        it('should call placeItemBack when tile type is DoorOpen, DoorClosed, or Wall', () => {
            const mockItem: GameItem = {
                id: 111,
                name: 'Point de départ',
                type: GameItemTypes.Attribute,
                description: 'abc',
                imagePath: 'assets/items/startpoint.png',
            };
            const tile: Tile = { type: TileTypes.Generic, image: '', position: { x: 1, y: 1 }, id: '1;1', hasObject: true, object: mockItem };
            spyOn(service as any, 'placeItemBack');
            service.currentSelectedType = TileTypes.DoorOpen;
            service['changeTileAttributes'](tile);

            expect(tile.image).toBe('assets/tiles/opened-door.jpg');
            expect(service['placeItemBack']).toHaveBeenCalledWith(tile);
        });

        it('should set the correct image for each tile type', () => {
            const tileTypesToImages = new Map<TileTypes, string>([
                [TileTypes.Generic, PathTileImage.Base],
                [TileTypes.Water, PathTileImage.Water],
                [TileTypes.DoorOpen, PathTileImage.OpenedDoor],
                [TileTypes.DoorClosed, PathTileImage.ClosedDoor],
                [TileTypes.Ice, PathTileImage.Ice],
                [TileTypes.Wall, PathTileImage.Wall],
            ]);

            tileTypesToImages.forEach((expectedImage, tileType) => {
                service.currentSelectedType = tileType;
                const tile: Tile = { type: TileTypes.Generic, image: '', position: { x: 2, y: 2 }, id: '2;2', hasObject: false };
                service['changeTileAttributes'](tile);
                expect(tile.type).toBe(tileType);
                expect(tile.image).toBe(expectedImage);
            });
        });

        it('should not change the tile image for an invalid tile type', () => {
            service.currentSelectedType = 'INVALID' as TileTypes;
            const tile: Tile = { type: TileTypes.Generic, image: 'assets/tiles/generic.jpg', position: { x: 3, y: 3 }, id: '3;3', hasObject: false };
            service['changeTileAttributes'](tile);
            expect(tile.image).toBe('assets/tiles/generic.jpg');
            expect(tile.type).toBe(service.currentSelectedType);
        });
    });

    describe('objectVerification', () => {
        const normalMockItem: GameItem = {
            id: 1,
            name: 'Potion de vitesse',
            type: GameItemTypes.Attribute,
            description: 'Une potion permettant de te donner de la vitesse !',
            affectsAttribute: true,
            imagePath: 'assets/items/speedboost.png',
            isPlaced: false,
        };

        const randomMockItem: GameItem = {
            id: 7,
            name: 'Objet aléatoire',
            type: GameItemTypes.Random,
            description: 'Objet aléatoire magique.',
            imagePath: 'assets/items/random.png',
            isPlaced: false,
        };

        const startPointMockItem: GameItem = {
            id: 8,
            name: 'Point de départ',
            type: GameItemTypes.StartPoint,
            description: 'Point de départ',
            imagePath: 'assets/items/startpoint.png',
            isPlaced: false,
        };
        const testMap: Tile[] = [
            {
                type: TileTypes.Generic,
                position: { x: 0, y: 0 },
                object: { ...randomMockItem, isPlaced: true },
                hasObject: true,
                image: 'assets/tuile-base.png',
                id: '0;0',
            },
            {
                type: TileTypes.Generic,
                position: { x: 0, y: 1 },
                object: { ...startPointMockItem, isPlaced: true },
                hasObject: true,
                image: 'assets/tuile-base.png',
                id: '0;1',
            },
            {
                type: TileTypes.Generic,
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

        it('should unmark random object placed', () => {
            service.markAsPlaced(randomMockItem);
            mockMapObjectManager.placedRandomObjects = 1;
            service.unMarkAsPlaced(randomMockItem);
            expect(randomMockItem.isPlaced).toBeFalse();
            expect(service['placedObjects'].has(normalMockItem.id)).toBeFalse();
        });

        it('should unmark startpoint object placed', () => {
            service.markAsPlaced(startPointMockItem);
            mockMapObjectManager.placedRandomObjects = 1;
            service.unMarkAsPlaced(startPointMockItem);
            expect(startPointMockItem.isPlaced).toBeFalse();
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
