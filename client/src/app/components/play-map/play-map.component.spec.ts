import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlayMapComponent } from './play-map.component';

describe('PlayMapComponent', () => {
    let component: PlayMapComponent;
    let fixture: ComponentFixture<PlayMapComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PlayMapComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(PlayMapComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
