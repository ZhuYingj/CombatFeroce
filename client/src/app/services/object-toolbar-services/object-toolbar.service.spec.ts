/* eslint-disable @typescript-eslint/no-explicit-any */

import { TestBed } from '@angular/core/testing';
import { GameItem } from '@app/interfaces/game-item';
import { DragDropService } from '@app/services/drag-drop-services/drag-drop.service';
import { MapEditService } from '@app/services/map-edit-services/map-edit.service';
import { GameItemTypes } from '@common/enums/game-item-types';
import { ObjectToolbarService } from './object-toolbar.service';
import SpyObj = jasmine.SpyObj;
import { Tile } from '@common/interfaces/tile';
import { TileTypes } from '@common/enums/tile-type';

const NB_ITEMS_AFTER_FLAG = 9;

describe('ObjectToolbarService', () => {
    let service: ObjectToolbarService;
    let dragDropServiceSpy: SpyObj<DragDropService>;
    let mapEditServiceSpy: SpyObj<MapEditService>;
    const item: GameItem = {
        id: 1,
        name: 'Potion de vitesse',
        type: GameItemTypes.ATTRIBUTE,
        description: 'Une potion permettant de te donner de la vitesse !',
        affectsAttribute: true,
        imagePath: 'assets/images/speedboost.png',
    };

    beforeEach(() => {
        dragDropServiceSpy = jasmine.createSpyObj('DragDropService', ['onDragStart']);
        mapEditServiceSpy = jasmine.createSpyObj('MapEditService', ['setMaxStartPoints', 'getRemainingStartPoints', 'unMarkAsPlaced']);

        TestBed.configureTestingModule({
            providers: [
                ObjectToolbarService,
                { provide: DragDropService, useValue: dragDropServiceSpy },
                { provide: MapEditService, useValue: mapEditServiceSpy },
            ],
        });

        service = TestBed.inject(ObjectToolbarService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should call dragDropService.onDragStart() when item is not placed on the map', () => {
        const dragEvent = new DragEvent('dragstart');
        service.draggedItem = item;
        service.onDragStart(dragEvent, item);
        expect(dragDropServiceSpy.onDragStart).toHaveBeenCalled();
        expect(dragDropServiceSpy.onDragStart).toHaveBeenCalledWith(dragEvent, item, undefined);
    });

    it('should call preventDefault() when item is placed on the map', () => {
        const dragEvent = new DragEvent('dragstart');

        spyOn(service.placedObjects, 'has').and.returnValue(true);
        spyOn(dragEvent, 'preventDefault');

        service.onDragStart(dragEvent, item);

        expect(dragEvent.preventDefault).toHaveBeenCalled();
    });
    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should generate a flag only once', () => {
        service.generateFlag();
        expect(service.flag).toBeDefined();
        expect(service.items.length).toBe(NB_ITEMS_AFTER_FLAG);
        service.generateFlag();
        expect(service.items.length).toBe(NB_ITEMS_AFTER_FLAG);
    });

    it('should return false if gameMode is not ctf', () => {
        service.gameMode = 'classic';
        expect(service.isCaptureTheFlagMode()).toBeFalse();
    });

    it('should return true if gameMode is ctf', () => {
        service.gameMode = 'ctf';
        expect(service.isCaptureTheFlagMode()).toBeTrue();
    });

    it('should add a startpoint', () => {
        service.addStartPoint();
        expect(service.numberOfStartPoints).toBe(1);
    });

    it('should set current description when showDescription is called', () => {
        service.showDescription(item);
        expect(service.currentDescription).toBe(item.description);
    });

    it('should clear current description', () => {
        service.currentDescription = 'test';
        service.hideDescription();
        expect(service.currentDescription).toBeNull();
    });
    it('should remove the object from the map when dragged in the toolbar', () => {
        const mockDragEnd = new DragEvent('dragstart', { dataTransfer: new DataTransfer() });
        const mockOrigin: Tile = { id: 'ss', type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: true, image: 'aaa', object: item };
        mockDragEnd.dataTransfer?.setData('gameItem', JSON.stringify(item));
        mockDragEnd.dataTransfer?.setData('originTile', mockOrigin.id);
        mapEditServiceSpy.map = [mockOrigin];
        service.onDropToolbar(mockDragEnd);
        expect(mockOrigin.hasObject).toBeFalse();
        expect(mockOrigin.object).toBeFalsy();
    });
    it('should not remove the object from the map if not dropped in the toolbar', () => {
        const mockDragEnd = new DragEvent('dragstart', { dataTransfer: new DataTransfer() });
        const mockOrigin: Tile = { id: 'ss', type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: true, image: 'aaa', object: item };
        mapEditServiceSpy.map = [mockOrigin];
        service.onDropToolbar(mockDragEnd);
        expect(mockOrigin.hasObject).toBeTrue();
        expect(mockOrigin.object).toBeTruthy();
    });
});
