import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlayerInfoComponent } from './player-info.component';
import { FormPlayer, Stats } from '@common/interfaces/form-player';

describe('PlayerInfoComponent', () => {
    let component: PlayerInfoComponent;
    let fixture: ComponentFixture<PlayerInfoComponent>;
    let mockPlayer: FormPlayer;
    beforeEach(async () => {
        mockPlayer = { name: 'smolder', imageAvatarUrl: '../assets/avatar1.jpg', stats: {} as Stats, dice4Value: '', dice6Value: '' };
        await TestBed.configureTestingModule({
            imports: [PlayerInfoComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(PlayerInfoComponent);
        component = fixture.componentInstance;
        component.player = mockPlayer;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
