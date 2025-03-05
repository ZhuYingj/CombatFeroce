import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MapPreviewComponent } from './map-preview.component';
import { MapSize } from '@app/interfaces/game';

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

    it('should render the grid with the correct size', () => {
        // eslint-disable-next-line @typescript-eslint/no-magic-numbers
        component.mapSize = 4 as MapSize;
        fixture.detectChanges();

        const gridElement = fixture.debugElement.query(By.css('mat-grid-list'));
        expect(gridElement.attributes['cols']).toBe('4');
    });
});
