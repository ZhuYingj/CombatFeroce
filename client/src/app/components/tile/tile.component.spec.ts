import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GameItem } from '@common/interfaces/game-item';
import { MapEditService } from '@app/services/map-edit-services/map-edit.service';
import { ObjectToolbarService } from '@app/services/object-toolbar-services/object-toolbar.service';
import { TileTypes } from '@common/enums/tile-type';
import { Tile } from '@common/interfaces/tile';
import { TileComponent } from './tile.component';
import SpyObj = jasmine.SpyObj;

describe('TileComponent', () => {
    const mockTile: Tile = {
        id: '0;0',
        type: TileTypes.Generic,
        position: { x: 0, y: 0 },
        image: '',
        hasObject: false,
    };
    let component: TileComponent;
    let fixture: ComponentFixture<TileComponent>;
    let mapEditServiceSpy: SpyObj<MapEditService>;
    let objectToolbarServiceSpy: SpyObj<ObjectToolbarService>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TileComponent],
        }).compileComponents();
    });
    beforeEach(() => {
        mapEditServiceSpy = jasmine.createSpyObj('MapEditService', ['onMouseDown']);
        objectToolbarServiceSpy = jasmine.createSpyObj('ObjectToolbarService', ['onDragStart']);
        TestBed.overrideProvider(MapEditService, { useValue: mapEditServiceSpy });
        TestBed.overrideProvider(ObjectToolbarService, { useValue: objectToolbarServiceSpy });

        fixture = TestBed.createComponent(TileComponent);

        component = fixture.debugElement.componentInstance;
        component.tile = mockTile;
        fixture.autoDetectChanges();
    });

    it('should create the component without any dependencies', () => {
        expect(component).toBeTruthy();
    });
    it('should emit mouseButton and tile.id on left mouse down', () => {
        spyOn(component.mouseDown, 'emit');
        spyOn(component.tileChange, 'emit');
        const mockMouseDownLeft = new MouseEvent('mousedown');
        component.onMouseDown(mockMouseDownLeft);

        expect(component.mouseDown.emit).toHaveBeenCalled();
        expect(component.mouseDown.emit).toHaveBeenCalledWith(0);

        expect(component.tileChange.emit).toHaveBeenCalled();
        expect(component.tileChange.emit).toHaveBeenCalledWith('0;0');
    });
    it('should emit mouseButton and tile.id on right mouse down', () => {
        spyOn(component.mouseDown, 'emit');
        spyOn(component.tileChange, 'emit');
        const mockMouseDownRight = new MouseEvent('mousedown', { button: 2 });
        component.onMouseDown(mockMouseDownRight);

        expect(component.tileChange.emit).toHaveBeenCalled();
        expect(component.tileChange.emit).toHaveBeenCalledWith('0;0');

        expect(component.mouseDown.emit).toHaveBeenCalled();
        expect(component.mouseDown.emit).toHaveBeenCalledWith(2);
    });
    it('should not remove GameItem from its tile when removeObject is called and tile has no object', () => {
        spyOn(component.objectDelete, 'emit');
        const mockMouseEvent = new MouseEvent('contextmenu', { button: 2 });
        component.removeObject(mockMouseEvent);
        expect(component.objectDelete.emit).not.toHaveBeenCalled();
    });

    it('should not remove GameItem from its tile when removeObject is called and tile has object', () => {
        component.tile.hasObject = true;
        component.tile.object = {} as GameItem;
        spyOn(component.objectDelete, 'emit');
        expect(component.tile.object).toBeTruthy();
        expect(component.tile.hasObject).toBeTrue();

        const mockMouseEvent = new MouseEvent('contextmenu', { button: 2 });
        component.removeObject(mockMouseEvent);
        expect(component.objectDelete.emit).toHaveBeenCalled();
        expect(component.tile.object).toBeFalsy();
        expect(component.tile.hasObject).toBeFalse();
    });
});
