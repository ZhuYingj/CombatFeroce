import { TestBed } from '@angular/core/testing';

import { GameItem, GameItemTypes } from '@app/interfaces/game-item';
import { Tile, TileTypes } from '@app/interfaces/tile';
import { DragDropService } from '@app/services/drag-drop-services/drag-drop.service';
import { GameService } from '@app/services/game-services/game.service';
import { MapEditService } from '@app/services/map-edit-services/map-edit.service';
import SpyObj = jasmine.SpyObj;

describe('DragDropService', () => {
    let service: DragDropService;
    let mapEditServiceSpy: SpyObj<MapEditService>;
    let gameServiceSpy: SpyObj<GameService>;
    let mockObject: GameItem;
    beforeEach(() => {
        mockObject = {
            id: 1,
            name: 'aa',
            type: GameItemTypes.ATTRIBUTE,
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

    it('should transfer object to tile if dropped from toolbar (not another tile) on valid tile', () => {
        const mockDragEnd = new DragEvent('dragstart', { dataTransfer: new DataTransfer() });
        
        mockDragEnd.dataTransfer?.setData('gameItem', JSON.stringify(mockObject));
        const mockTile: Tile = { id: 's', type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: 'aaa' };
        service.onDrop(mockDragEnd, mockTile);
        expect(mockTile.hasObject).toBeTrue();
        expect(mockTile.object).toBeTruthy();
    });

    it('should not transfer object to tile if dropped from toolbar (not another tile) on invalid tile', () => {
        const mockDragEnd = new DragEvent('dragstart', { dataTransfer: new DataTransfer() });
       
        mockDragEnd.dataTransfer?.setData('gameItem', JSON.stringify(mockObject));
        const mockTile: Tile = { id: 's', type: TileTypes.WALL, position: { x: 0, y: 0 }, hasObject: false, image: 'aaa' };
        service.onDrop(mockDragEnd, mockTile);
        expect(mockTile.hasObject).toBeFalse();
        expect(mockTile.object).toBeFalsy();
    });

    it('should transfer from originTile if target tile is valid', () => {
        const mockDragEnd = new DragEvent('dragend', { dataTransfer: new DataTransfer() });
        
        const mockTile: Tile = { id: 's', type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: 'aaa' };
        const mockOrigin: Tile = { id: 'ss', type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: true, image: 'aaa', object: mockObject };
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
        const mockDragEnd = new DragEvent('dragend', { dataTransfer: new DataTransfer() });
        
        const mockTile: Tile = { id: 's', type: TileTypes.WALL, position: { x: 0, y: 0 }, hasObject: false, image: 'aaa' };
        const mockOrigin: Tile = { id: 'ss', type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: true, image: 'aaa', object: mockObject };
        mockDragEnd.dataTransfer?.setData('gameItem', JSON.stringify(mockObject));
        mockDragEnd.dataTransfer?.setData('originTile', mockOrigin.id);
        mapEditServiceSpy.map = [mockOrigin];

        service.onDrop(mockDragEnd, mockTile);

        expect(mockOrigin.hasObject).toBeFalse();
        expect(mockOrigin.object).toBeFalsy();
        expect(mockTile.hasObject).toBeFalse();
        expect(mockTile.object).toBeFalsy();
    });

    it('should save drag data on drag start', () => {
        const mockDrag = new DragEvent('dragstart', { dataTransfer: new DataTransfer() });
        const mockTile: Tile = { id: 'ss', type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: true, image: 'aaa', object: mockObject };
        
        service.onDragStart(mockDrag, mockObject, mockTile);

        expect(service.currentDraggedItem).toBe(mockObject);
        expect(mockDrag.dataTransfer?.getData('gameItem')).toBe(JSON.stringify(mockObject));
        expect(mockDrag.dataTransfer?.getData('originTile')).toBe(mockTile.id);
    });

    it('should not have an origin tile if none is provided', () => {
        const mockDrag = new DragEvent('dragstart', { dataTransfer: new DataTransfer() });
        
        service.onDragStart(mockDrag, mockObject);
        expect(service.currentDraggedItem).toBe(mockObject);
        expect(mockDrag.dataTransfer?.getData('gameItem')).toBe(JSON.stringify(mockObject));
        expect(mockDrag.dataTransfer?.getData('originTile')).toBe('');
        
    });

    it('should call preventDefault when drag over', () => {
        const mockDrag = new DragEvent('dragstart', { dataTransfer: new DataTransfer() });
        spyOn(mockDrag, 'preventDefault');
        service.onDragOver(mockDrag);
        expect(mockDrag.preventDefault).toHaveBeenCalled();
    });
    
});
