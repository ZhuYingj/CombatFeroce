import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { MapEditService } from '@app/services/map-edit-services/map-edit.service';
import { MapObjectManagerService } from '@app/services/map-object-manager-services/map-object-manager.service';
import { ObjectToolbarService } from '@app/services/object-toolbar-services/object-toolbar.service';
import { BehaviorSubject, of } from 'rxjs';
import { ObjectToolbarComponent } from './object-toolbar.component';
import SpyObj = jasmine.SpyObj;

const MAP_SIZE_LARGE = 15;
const NB_STARTING_POINT = 0;
/* eslint-disable @typescript-eslint/no-explicit-any */ // pour le mock
describe('ObjectToolbarComponent', () => {
    let component: ObjectToolbarComponent;
    let fixture: ComponentFixture<ObjectToolbarComponent>;
    let objectToolbarServiceSpy: SpyObj<ObjectToolbarService>;
    let mapEditServiceSpy: SpyObj<MapEditService>;
    let mapObjectManagerSpy: SpyObj<MapObjectManagerService>;
    let activatedRouteMock: any;

    beforeEach(() => {
        objectToolbarServiceSpy = jasmine.createSpyObj('ObjectToolbarService', ['calculateNumberOfItems', 'isCaptureTheFlagMode', 'generateFlag']);

        mapEditServiceSpy = jasmine.createSpyObj(
            'MapEditService',
            ['getRemainingRandomObjects', 'getRemainingStartPoints', 'calculateNumberOfRandomItems'],
            { placedRandomObjects$: of(0), placedStartPoints$: of(0) },
        );

        mapObjectManagerSpy = jasmine.createSpyObj('MapObjectManagerService', [
            'calculateNumberOfRandomItems',
            'getRemainingRandomObjects',
            'getRemainingStartPoints',
        ]);
        activatedRouteMock = {
            queryParamMap: of({
                get: (key: string) => {
                    const params: { [key: string]: string } = { gameMode: 'ctf', gamesize: '15' };
                    return params[key];
                },
            }),
        };
        mapObjectManagerSpy.placedRandomObjects$ = new BehaviorSubject<number>(0);
        mapObjectManagerSpy.placedStartPoints$ = new BehaviorSubject<number>(0);

        mapObjectManagerSpy.maxRandomObjects = 3;
        mapObjectManagerSpy.placedRandomObjects = 3;
        mapObjectManagerSpy.maxStartPoints = 2;
        mapObjectManagerSpy.placedStartPoints = 3;

        TestBed.configureTestingModule({
            imports: [ObjectToolbarComponent],
            providers: [
                { provide: ObjectToolbarService, useValue: objectToolbarServiceSpy },
                { provide: MapEditService, useValue: mapEditServiceSpy },
                { provide: ActivatedRoute, useValue: activatedRouteMock },
            ],
        });

        fixture = TestBed.createComponent(ObjectToolbarComponent);
        component = fixture.componentInstance;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should set mapSize, gameMode', () => {
        component.ngOnInit();
        expect(objectToolbarServiceSpy.mapSize).toEqual(MAP_SIZE_LARGE);
        expect(objectToolbarServiceSpy.gameMode).toEqual('ctf');
    });
    it('should set the mapSize to 0 and gameMode to empty string if not provided', () => {
        activatedRouteMock.queryParamMap = of({
            get: (key: string) => {
                const params: { [key: string]: string } = {};
                return params[key];
            },
        });
        component.ngOnInit();
        expect(objectToolbarServiceSpy.mapSize).toEqual(0);
        expect(objectToolbarServiceSpy.gameMode).toEqual('');
    });
    // it('should call calculateNumberOfRandomItems', () => {
    //     component.ngOnInit();
    //     expect( mapObjectManagerSpy.calculateNumberOfRandomItems).toHaveBeenCalled();
    // });
    it('should call generateFlag only when in ctf mode ', () => {
        objectToolbarServiceSpy.isCaptureTheFlagMode.and.returnValue(true);
        component.ngOnInit();
        expect(objectToolbarServiceSpy.generateFlag).toHaveBeenCalled();
    });
    it('should call getRemainingRandomObjects', () => {
        mapObjectManagerSpy.getRemainingRandomObjects.and.returnValue(NB_STARTING_POINT);
        component.ngOnInit();
        expect(objectToolbarServiceSpy.remainingRandomObjects).toBe(NB_STARTING_POINT);
    });
    it('should call getRemainingStartPoints', () => {
        mapObjectManagerSpy.getRemainingStartPoints.and.returnValue(NB_STARTING_POINT);
        component.ngOnInit();
        expect(objectToolbarServiceSpy.remainingStartPoints).toBe(NB_STARTING_POINT);
    });
});
