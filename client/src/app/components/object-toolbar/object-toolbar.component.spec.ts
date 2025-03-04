import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { MapEditService } from '@app/services/map-edit-services/map-edit.service';
import { ObjectToolbarService } from '@app/services/object-toolbar-services/object-toolbar.service';
import { of } from 'rxjs';
import { ObjectToolbarComponent } from './object-toolbar.component';
import SpyObj = jasmine.SpyObj;

const MAP_SIZE_LARGE = 15;
const NB_STARTING_POINT = 3;
/* eslint-disable @typescript-eslint/no-explicit-any */
describe('ObjectToolbarComponent', () => {
    let component: ObjectToolbarComponent;
    let fixture: ComponentFixture<ObjectToolbarComponent>;
    let objectToolbarServiceSpy: SpyObj<ObjectToolbarService>;
    let mapEditServiceSpy: SpyObj<MapEditService>;
    let activatedRouteMock: any;

    beforeEach(() => {
        objectToolbarServiceSpy = jasmine.createSpyObj('ObjectToolbarService', ['calculateNumberOfItems', 'isCaptureTheFlagMode', 'generateFlag']);

        mapEditServiceSpy = jasmine.createSpyObj(
            'MapEditService',
            ['getRemainingRandomObjects', 'getRemainingStartPoints', 'calculateNumberOfRandomItems'],
            { placedRandomObjects$: of(0), placedStartPoints$: of(0) },
        );

        activatedRouteMock = {
            queryParamMap: of({
                get: (key: string) => {
                    const params: { [key: string]: string } = { gameMode: 'ctf', gamesize: '15' };
                    return params[key];
                },
            }),
        };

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
    it('should call calculateNumberOfRandomItems', () => {
        component.ngOnInit();
        expect(mapEditServiceSpy.calculateNumberOfRandomItems).toHaveBeenCalled();
    });
    it('should call generateFlag only when in ctf mode ', () => {
        objectToolbarServiceSpy.isCaptureTheFlagMode.and.returnValue(true);
        component.ngOnInit();
        expect(objectToolbarServiceSpy.generateFlag).toHaveBeenCalled();
    });
    it('should call getRemainingRandomObjects', () => {
        mapEditServiceSpy.getRemainingRandomObjects.and.returnValue(NB_STARTING_POINT);
        component.ngOnInit();
        expect(objectToolbarServiceSpy.remainingRandomObjects).toBe(NB_STARTING_POINT);
    });
    it('should call getRemainingStartPoints', () => {
        mapEditServiceSpy.getRemainingStartPoints.and.returnValue(NB_STARTING_POINT);
        component.ngOnInit();
        expect(objectToolbarServiceSpy.remainingStartPoints).toBe(NB_STARTING_POINT);
    });
});
