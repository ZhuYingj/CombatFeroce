/* eslint-disable @typescript-eslint/no-explicit-any */

import { TestBed } from '@angular/core/testing';
import { GameItem } from '@app/interfaces/game-item';
import { GameItemTypes } from '@common/game-item-types';
import { DragDropService } from '@app/services/drag-drop-services/drag-drop.service';
import { MapEditService } from '@app/services/map-edit-services/map-edit.service';
import { ObjectToolbarService } from './object-toolbar.service';
import SpyObj = jasmine.SpyObj;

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
        mapEditServiceSpy = jasmine.createSpyObj('MapEditService', ['setMaxStartPoints', 'getRemainingStartPoints']);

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
        // const item: GameItem = {
        //     id: 1,
        //     name: 'Potion de vitesse',
        //     type: GameItemTypes.ATTRIBUTE,
        //     description: 'Une potion permettant de te donner de la vitesse !',
        //     affectsAttribute: true,
        //     imagePath: 'assets/images/speedboost.png',
        // };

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
});
