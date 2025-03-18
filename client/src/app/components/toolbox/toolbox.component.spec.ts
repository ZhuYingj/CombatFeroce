import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TileTypes } from '@common/enums/tile-type';
import { ToolboxComponent } from './toolbox.component';

describe('ToolboxComponent', () => {
    let component: ToolboxComponent;
    let fixture: ComponentFixture<ToolboxComponent>;

    function testTiles(selected: string, type: TileTypes) {
        expect(component.selectedComponent).toBe('generic');
        component.selectComponent(selected);
        expect(component.selectedComponent).toBe(selected);
        expect(component.selectedComponentEvent.emit).toHaveBeenCalledWith(type);

        component.selectComponent(selected);
        expect(component.selectedComponent).toBe('');
        expect(component.selectedComponentEvent.emit).toHaveBeenCalledWith(TileTypes.None);
    }

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ToolboxComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(ToolboxComponent);
        component = fixture.debugElement.componentInstance;
        spyOn(component.selectedComponentEvent, 'emit');
        fixture.autoDetectChanges();
    });

    it('should create without dependencies', () => {
        expect(component).toBeTruthy();
    });
    it('water should select water, and unselect it if re-selected', () => {
        testTiles('water', TileTypes.Water);
    });
    it('generic should select generic, and unselect it if re-selected', () => {
        component.selectedComponent = '';
        component.selectComponent('generic');
        expect(component.selectedComponent).toBe('generic');
        expect(component.selectedComponentEvent.emit).toHaveBeenCalledWith(TileTypes.Generic);
        component.selectComponent('generic');
        expect(component.selectedComponent).toBe('');
        expect(component.selectedComponentEvent.emit).toHaveBeenCalledWith(TileTypes.None);
    });
    it('door should select door, and unselect it if re-selected', () => {
        testTiles('door', TileTypes.DoorClosed);
    });
    it('wall should select wall, and unselect it if re-selected', () => {
        testTiles('wall', TileTypes.Wall);
    });
    it('ice should select ice, and unselect it if re-selected', () => {
        testTiles('ice', TileTypes.Ice);
    });
});
