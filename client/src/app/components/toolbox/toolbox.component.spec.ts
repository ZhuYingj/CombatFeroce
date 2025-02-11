import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TileTypes } from '@app/interfaces/tile';
import { ToolboxComponent } from './toolbox.component';


describe('ToolboxComponent', () => {
    let component: ToolboxComponent;
    let fixture: ComponentFixture<ToolboxComponent>;

    function testTiles(selected:string, type: TileTypes){
        expect(component.selectedComponent).toBe('generic');
        component.selectComponent(selected);
        expect(component.selectedComponent).toBe(selected);
        expect(component.selectedComponentEvent.emit).toHaveBeenCalledWith(type);

        component.selectComponent(selected);
        expect(component.selectedComponent).toBe('');
        expect(component.selectedComponentEvent.emit).toHaveBeenCalledWith(TileTypes.NONE);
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
    it('water should select water, and unselect it if re-selected',()=>{
        testTiles('water', TileTypes.WATER);  
    });
    it('generic should select generic, and unselect it if re-selected',()=>{
        component.selectedComponent = '';
        component.selectComponent('generic');
        expect(component.selectedComponent).toBe('generic');
        expect(component.selectedComponentEvent.emit).toHaveBeenCalledWith(TileTypes.GENERIC);
        component.selectComponent('generic');
        expect(component.selectedComponent).toBe('');
        expect(component.selectedComponentEvent.emit).toHaveBeenCalledWith(TileTypes.NONE);
    });
    it('door should select door, and unselect it if re-selected',()=>{
        testTiles('door', TileTypes.DOORCLOSED);  
    });
    it('wall should select wall, and unselect it if re-selected',()=>{
        testTiles('wall', TileTypes.WALL);
    });
    it('ice should select ice, and unselect it if re-selected',()=>{
        testTiles('ice', TileTypes.ICE);  
    });

        
        
        
});
