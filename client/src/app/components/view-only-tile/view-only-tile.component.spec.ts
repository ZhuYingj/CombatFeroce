import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewOnlyTileComponent } from './view-only-tile.component';
import { Tile } from '@common/interfaces/tile';

describe('ViewOnlyTileComponent', () => {
    let component: ViewOnlyTileComponent;
    let fixture: ComponentFixture<ViewOnlyTileComponent>;
    const mockTile: Tile = { image: '' } as Tile;
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ViewOnlyTileComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(ViewOnlyTileComponent);
        component = fixture.componentInstance;
        component.tile = mockTile;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
