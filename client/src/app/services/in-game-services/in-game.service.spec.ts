import { TestBed } from '@angular/core/testing';
import { InGameService } from './in-game.service';
import { Game } from '@common/interfaces/game';
import { MapSize } from '@common/enums/map-size';
import { GameMode } from '@common/enums/game-mode';
import { Lobby } from '@common/interfaces/lobby';
import { FORM_PLAYER_MOCK } from '@common/constants/form-player-constants';

describe('InGameService', () => {
    let service: InGameService;

    const mockGame: Game = {
        id: '1',
        name: 'testGame',
        size: MapSize.SMALL,
        mode: GameMode.CLASSIC,
        description: 'test',
        imageUrl: '',
        lastModified: new Date(),
        isVisible: true,
        nStartPoints: 0,
        map: [],
    };

    const mockLobby: Lobby = {
        code: '0000',
        players: [FORM_PLAYER_MOCK],
        isLocked: false,
        host: FORM_PLAYER_MOCK.name,
        game: mockGame,
    };
    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(InGameService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('all attributes should reset after clearData', () => {
        service.selectedGame = mockGame;
        service.selfPlayer = FORM_PLAYER_MOCK;
        service.lobby = mockLobby;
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
