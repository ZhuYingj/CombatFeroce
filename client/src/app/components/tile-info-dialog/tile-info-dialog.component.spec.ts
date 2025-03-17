import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TileTypes } from '@common/enums/tile-type';
import { getCostTile, Tile } from '@common/interfaces/tile';
import { TileInfoDialogComponent } from './tile-info-dialog.component';

describe('TileInfoDialogComponent', () => {
    let component: TileInfoDialogComponent;
    let fixture: ComponentFixture<TileInfoDialogComponent>;

    const mockTile: Tile = {
        id: '1',
        type: TileTypes.DOOR_CLOSED,
        position: { x: 1, y: 1 },
        hasObject: false,
        image: 'nothing',
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TileInfoDialogComponent],
            providers: [{ provide: MAT_DIALOG_DATA, useValue: mockTile }],
        }).compileComponents();

        fixture = TestBed.createComponent(TileInfoDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should update tile cost after construction', () => {
        expect(component.tileCost).toEqual(getCostTile(mockTile));
    });
});
