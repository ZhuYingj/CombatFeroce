import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GameItem } from '@app/interfaces/game-item';
import { Tile, TileTypes } from '@app/interfaces/tile';
import { MapEditService } from '@app/services/map-edit.service';
import { ObjectToolbarService } from '@app/services/object-toolbar.service';
import { TuileComponent } from './tuile.component';


import SpyObj = jasmine.SpyObj;



describe('TuileComponent', () => {
    const mockTile : Tile = {
        id: '0;0',
        type: TileTypes.GENERIC,
        position: {x:0, y:0},
        image: '',
        hasObject: false,
    }
    let component: TuileComponent;
    let fixture: ComponentFixture<TuileComponent>;
    let mapEditServiceSpy: SpyObj<MapEditService>;
    let objectToolbarServiceSpy: SpyObj<ObjectToolbarService>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TuileComponent],
        }).compileComponents();
    });
    beforeEach(() => {
        mapEditServiceSpy = jasmine.createSpyObj('MapEditService', ['onMouseDown']);
        objectToolbarServiceSpy = jasmine.createSpyObj('ObjectToolbarService',['onDragStart']);

        

        TestBed.overrideProvider(MapEditService, {useValue : mapEditServiceSpy});
        TestBed.overrideProvider(ObjectToolbarService, {useValue : objectToolbarServiceSpy});
        
        fixture = TestBed.createComponent(TuileComponent);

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
        const mockMouseDownRight = new MouseEvent('mousedown', {button: 2});
        component.onMouseDown(mockMouseDownRight);

        expect(component.tileChange.emit).toHaveBeenCalled();
        expect(component.tileChange.emit).toHaveBeenCalledWith('0;0');

        expect(component.mouseDown.emit).toHaveBeenCalled();
        expect(component.mouseDown.emit).toHaveBeenCalledWith(2);
        

    });
    it('should not remove GameItem from its tile when removeObject is called and tile has no object', () => {
        spyOn(component.ObjectDelete, 'emit');
        const mockMouseEvent = new MouseEvent('contextmenu', {button: 2});
        component.removeObject(mockMouseEvent);
        expect(component.ObjectDelete.emit).not.toHaveBeenCalled();
    });

    it('should not remove GameItem from its tile when removeObject is called and tile has object', () => {
        mockTile.hasObject = true;
        mockTile.object = {} as GameItem;
        component.tile = mockTile;
        spyOn(component.ObjectDelete, 'emit');
        expect(component.tile.object).toBeTruthy();
        expect(component.tile.hasObject).toBeTrue();

        const mockMouseEvent = new MouseEvent('contextmenu', {button: 2});
        component.removeObject(mockMouseEvent);
        expect(component.ObjectDelete.emit).toHaveBeenCalled();
        expect(component.tile.object).toBeFalsy();
        expect(component.tile.hasObject).toBeFalse();
    });
});
