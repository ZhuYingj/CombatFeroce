import { TestBed } from '@angular/core/testing';
import { InGameService } from './in-game.service';
import { FORM_PLAYER_MOCK } from '@app/constants/form-player-constants';

describe('InGameService', () => {
    let service: InGameService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(InGameService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should add player to player list if player is not null', () => {
        service.addPlayerToGame(FORM_PLAYER_MOCK);
        expect(service.players.length).toBeGreaterThan(0);
    });

    it('should not add player to player list if null is passed', () => {
        service.addPlayerToGame(null);
        expect(service.players.length).toBe(0);
    });
});
