import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ToolboxSelectTileComponent } from './toolbox-select-tile.component';

describe('ToolboxSelectTileComponent', () => {
    let component: ToolboxSelectTileComponent;
    let fixture: ComponentFixture<ToolboxSelectTileComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ToolboxSelectTileComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(ToolboxSelectTileComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
