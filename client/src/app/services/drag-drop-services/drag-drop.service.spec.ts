import { TestBed } from '@angular/core/testing';
import { GameItem } from '@common/interfaces/game-item';
import { DragDropService } from '@app/services/drag-drop-services/drag-drop.service';
import { GameService } from '@app/services/game-services/game.service';
import { MapEditService } from '@app/services/map-edit-services/map-edit.service';
import { GameItemTypes } from '@common/enums/game-item-types';
import { TileTypes } from '@common/enums/tile-type';
import { Tile } from '@common/interfaces/tile';
import SpyObj = jasmine.SpyObj;

describe('DragDropService', () => {
    let service: DragDropService;
    let mapEditServiceSpy: SpyObj<MapEditService>;
    let gameServiceSpy: SpyObj<GameService>;
    let mockObject: GameItem;
    let mockDragEnd: DragEvent;
    let mockDragStart: DragEvent;

    beforeEach(() => {
        mockDragEnd = new DragEvent('dragend', { dataTransfer: new DataTransfer() });
        mockDragStart = new DragEvent('dragstart', { dataTransfer: new DataTransfer() });
        mockObject = {
            id: 1,
            name: 'aa',
            type: GameItemTypes.Attribute,
            description: 'aaa',
            imagePath: 'aaa',
        };

        mapEditServiceSpy = jasmine.createSpyObj('MapEditService', ['markAsPlaced', 'unMarkAsPlaced']);
        gameServiceSpy = jasmine.createSpyObj('GameService', ['']);
        TestBed.configureTestingModule({});
        TestBed.overrideProvider(MapEditService, { useValue: mapEditServiceSpy });
        TestBed.overrideProvider(GameService, { useValue: gameServiceSpy });
        service = TestBed.inject(DragDropService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should not set originTile if undefined', () => {
        service.onDragStart(mockDragStart, mockObject, undefined);
        expect(mockDragStart.dataTransfer?.getData('originTile')).toBeFalsy();
    });

    it('should set currentDraggedItem and update dataTransfer on drag start', () => {
        const mockTile: Tile = { id: 's', type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: 'aaa' };
        service.onDragStart(mockDragStart, mockObject, mockTile);
        expect(mockDragStart.dataTransfer?.getData('originTile')).toBeTruthy();
    });

    it('should transfer object to tile if dropped from toolbar (not another tile) on valid tile', () => {
        mockDragStart.dataTransfer?.setData('gameItem', JSON.stringify(mockObject));
        const mockTile: Tile = { id: 's', type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: 'aaa' };
        service.onDrop(mockDragStart, mockTile);
        expect(mockTile.hasObject).toBeTrue();
        expect(mockTile.object).toBeTruthy();
    });

    it('should not transfer object to tile if dropped from toolbar (not another tile) on invalid tile', () => {
        mockDragStart.dataTransfer?.setData('gameItem', JSON.stringify(mockObject));
        const mockTile: Tile = { id: 's', type: TileTypes.Wall, position: { x: 0, y: 0 }, hasObject: false, image: 'aaa' };
        service.onDrop(mockDragStart, mockTile);
        expect(mockTile.hasObject).toBeFalse();
        expect(mockTile.object).toBeFalsy();
    });

    it('should transfer from originTile if target tile is valid', () => {
        const mockTile: Tile = { id: 's', type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: 'aaa' };
        const mockOrigin: Tile = { id: 'ss', type: TileTypes.Generic, position: { x: 0, y: 1 }, hasObject: true, image: 'aaa', object: mockObject };
        mockDragEnd.dataTransfer?.setData('gameItem', JSON.stringify(mockObject));
        mockDragEnd.dataTransfer?.setData('originTile', mockOrigin.id);
        mapEditServiceSpy.map = [mockOrigin];

        service.onDrop(mockDragEnd, mockTile);
        expect(mockTile.hasObject).toBeTrue();
        expect(mockTile.object).toBeTruthy();
        expect(mockOrigin.hasObject).toBeFalse();
        expect(mockOrigin.object).toBeFalsy();
    });
    it('should not transfer from originTile if target tile is invalid', () => {
        const mockTile: Tile = { id: 's', type: TileTypes.Wall, position: { x: 0, y: 0 }, hasObject: false, image: 'aaa' };
        const mockOrigin: Tile = { id: 'ss', type: TileTypes.Generic, position: { x: 0, y: 1 }, hasObject: true, image: 'aaa', object: mockObject };
        mockDragEnd.dataTransfer?.setData('gameItem', JSON.stringify(mockObject));
        mockDragEnd.dataTransfer?.setData('originTile', mockOrigin.id);
        mapEditServiceSpy.map = [mockOrigin];

        service.onDrop(mockDragEnd, mockTile);

        expect(mockOrigin.hasObject).toBeFalse();
        expect(mockOrigin.object).toBeFalsy();
        expect(mockTile.hasObject).toBeFalse();
        expect(mockTile.object).toBeFalsy();
    });
    it('should set dropEffect to "move" on drag over', () => {
        const mockEvent = {
            preventDefault: jasmine.createSpy('preventDefault'),
            dataTransfer: {
                dropEffect: '',
            },
        } as unknown as DragEvent;
        service.onDragOver(mockEvent);
        expect(mockEvent.dataTransfer?.dropEffect).toBe('move');
    });

    it('should save drag data on drag start', () => {
        const mockTile: Tile = { id: 'ss', type: TileTypes.Generic, position: { x: 0, y: 1 }, hasObject: true, image: 'aaa', object: mockObject };
        service.onDragStart(mockDragStart, mockObject, mockTile);
        expect(mockDragStart.dataTransfer?.getData('gameItem')).toBe(JSON.stringify(mockObject));
        expect(mockDragStart.dataTransfer?.getData('originTile')).toBe(mockTile.id);
    });

    it('should not have an origin tile if none is provided', () => {
        service.onDragStart(mockDragStart, mockObject);
        expect(mockDragStart.dataTransfer?.getData('gameItem')).toBe(JSON.stringify(mockObject));
        expect(mockDragStart.dataTransfer?.getData('originTile')).toBe('');
    });

    it('should call preventDefault when drag over', () => {
        spyOn(mockDragStart, 'preventDefault');
        service.onDragOver(mockDragStart);
        expect(mockDragStart.preventDefault).toHaveBeenCalled();
    });
});
