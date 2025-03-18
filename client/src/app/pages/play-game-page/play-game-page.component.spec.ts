import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Subscription } from 'rxjs';
import { PlayGamePageComponent } from './play-game-page.component';

describe('PlayGamePageComponent', () => {
    let component: PlayGamePageComponent;
    let fixture: ComponentFixture<PlayGamePageComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PlayGamePageComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(PlayGamePageComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        component.FF();
        component.endTurn();
        component.dialog.open(PlayGamePageComponent);
        component.playerListSubscription = new Subscription();
        expect(component).toBeTruthy();
    });
});
