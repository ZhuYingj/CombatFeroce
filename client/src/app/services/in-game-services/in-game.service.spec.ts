import { TestBed } from '@angular/core/testing';
import { InGameService } from './in-game.service';

import { FORM_PLAYER_MOCK } from '@common/constants/form-player-constants';
import { MOCK_LOBBY } from '@common/constants/mock-constants';

describe('InGameService', () => {
    let service: InGameService;

    
    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(InGameService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('all attributes should reset after clearData', () => {
        service.lobby = MOCK_LOBBY;
        service.selectedGame = MOCK_LOBBY.game;
        service.selfPlayer = FORM_PLAYER_MOCK;
        service.selectedPlayer = FORM_PLAYER_MOCK;
        service.selectedAvatarIndex = 5;
        service.usedAvatars = [1, 2, 3];
        service.isJoinLobbyPage = true;
        service.clearData();
        expect(service.selectedGame).toBeNull();
        expect(service.selfPlayer).toBeNull();
        expect(service.lobby).toBeNull();
        expect(service.selectedPlayer).toBeNull();
        expect(service.selectedAvatarIndex).toBeNull();
        expect(service.usedAvatars).toEqual([]);
        expect(service.isJoinLobbyPage).toBeFalse();
    });
});
