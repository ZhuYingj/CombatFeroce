import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TileTypes } from '@common/enums/tile-type';
import { TileInfoDialogComponent } from './tile-info-dialog.component';
import { Tile } from '@common/interfaces/tile';

describe('TileInfoDialogComponent', () => {
    let component: TileInfoDialogComponent;
    let fixture: ComponentFixture<TileInfoDialogComponent>;

    const MOCK_WALL_TILE: Tile = {
        id: '1',
        type: TileTypes.WALL,
        position: { x: 1, y: 1 },
        hasObject: false,
        image: 'nothing',
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TileInfoDialogComponent],
            providers: [{ provide: MAT_DIALOG_DATA, useValue: MOCK_WALL_TILE }],
        }).compileComponents();

        fixture = TestBed.createComponent(TileInfoDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });


    it('should update tile cost to undefined tile is not reachable', () => {
        expect(component.tileCost).toEqual(undefined);
    });
});
