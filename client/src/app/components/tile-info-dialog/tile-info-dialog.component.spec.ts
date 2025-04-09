import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TileTypes } from '@common/enums/tile-type';
import { Tile } from '@common/interfaces/tile';
import { TileInfoDialogComponent } from './tile-info-dialog.component';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { FORM_PLAYER_MOCK } from '@common/constants/form-player-constants';

describe('TileInfoDialogComponent', () => {
    let component: TileInfoDialogComponent;
    let fixture: ComponentFixture<TileInfoDialogComponent>;
    let inGameServiceSpy: jasmine.SpyObj<InGameService>;

    const BASE_TILE: Tile = {
        id: '1',
        type: TileTypes.Wall,
        position: { x: 1, y: 1 },
        hasObject: false,
        image: 'nothing',
    };
    inGameServiceSpy = jasmine.createSpyObj('InGameService', ['getCostTile']);
    inGameServiceSpy.selfPlayer = FORM_PLAYER_MOCK;
    const componentSetup = async (tileType: TileTypes) => {
        await TestBed.configureTestingModule({
          imports: [TileInfoDialogComponent],
          providers: [
            { provide: InGameService, useValue: inGameServiceSpy },
            { provide: MAT_DIALOG_DATA, useValue: { ...BASE_TILE, type: tileType } }
          ],
        }).compileComponents();
        fixture = TestBed.createComponent(TileInfoDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    }

    it('should create', async () => {
        await componentSetup(TileTypes.Generic);
        expect(component).toBeTruthy();
    });

    it('should update tile cost to undefined tile is not reachable', async () => {
        await componentSetup(TileTypes.Wall);
        expect(component.tileCost).toEqual(undefined);
    });

    describe('tileType getter', () => {
        const testCases = [
          { type: TileTypes.DoorClosed, expected: 'Porte fermée' },
          { type: TileTypes.DoorOpen, expected: 'Porte ouverte' },
          { type: TileTypes.Wall, expected: 'Mur' },
          { type: TileTypes.Water, expected: 'Eau' },
          { type: TileTypes.Ice, expected: 'Glace' },
          { type: TileTypes.Generic, expected: 'Générique' },
          { type: TileTypes.None, expected: '' },
          { type: 'unknown' as TileTypes, expected: '' }
        ];
        testCases.forEach(({ type, expected }) => {
          it(`should return "${expected}" for ${type}`, async () => {
            await componentSetup(type);
            expect(component.tileType).toEqual(expected);
          });
        });
    });
});
