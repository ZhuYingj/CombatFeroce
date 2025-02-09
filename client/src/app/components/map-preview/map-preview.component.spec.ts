import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Tile, TileTypes } from '@app/interfaces/tile';
import { MapPreviewComponent } from './map-preview.component';

describe('MapPreviewComponent', () => {
    let component: MapPreviewComponent;
    let fixture: ComponentFixture<MapPreviewComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [MapPreviewComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(MapPreviewComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should render the correct number of tiles', () => {
        const tiles: Tile[] = [
            { id: '1', type: TileTypes.GENERIC, hasObject: false, position: { x: 1, y: 2 }, image: 'assets/tuile-base.png' },
            { id: '2', type: TileTypes.GENERIC, hasObject: false, position: { x: 0, y: 0 }, image: 'assets/tuile-base.png' },
        ];
        component.tiles = tiles;
        fixture.detectChanges();

        const tileElements = fixture.debugElement.queryAll(By.css('app-tuile'));
        expect(tileElements.length).toBe(tiles.length);
    });

    it('should render the grid with the correct size', () => {
        component.mapSize = 4;
        fixture.detectChanges();

        const gridElement = fixture.debugElement.query(By.css('mat-grid-list'));
        expect(gridElement.attributes['cols']).toBe('4');
    });
});
