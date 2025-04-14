import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { FORM_PLAYER_AI_MOCK, FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2 } from '@common/constants/form-player-constants';
import { GameItemTypes } from '@common/enums/game-item-types';
import { GameMode } from '@common/enums/game-mode';
import { MapSize } from '@common/enums/map-size';
import { TileTypes } from '@common/enums/tile-type';
import { FormPlayer } from '@common/interfaces/form-player';
import { Game } from '@common/interfaces/game';
import { PlayerListComponent } from './player-list.component';

import SpyObj = jasmine.SpyObj;

describe('PlayerListComponent', () => {
    let component: PlayerListComponent;
    let fixture: ComponentFixture<PlayerListComponent>;
    let socketServiceSpy: SpyObj<SocketClientService>;
    let inGameServiceSpy: SpyObj<InGameService>;

    const playerWithOneWin = { ...FORM_PLAYER_MOCK.stats, battlesWon: 1 };
    const mockPlayers: FormPlayer[] = [{ ...FORM_PLAYER_MOCK, stats: playerWithOneWin }, FORM_PLAYER_AI_MOCK];
    const mockMap = [
        { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
        { type: TileTypes.Generic, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
        { type: TileTypes.Generic, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
        {
            type: TileTypes.Generic,
            position: { x: 1, y: 1 },
            hasObject: true,
            object: {
                type: GameItemTypes.StartPoint,
                id: 0,
                name: '',
                description: '',
                imagePath: '',
            },
            image: '',
            id: '1;1',
        },
    ];
    const mockGame: Game = {
        id: 'game123',
        name: 'aaa',
        size: MapSize.Small,
        mode: GameMode.Classic,
        description: 'aaa',
        imageUrl: 'ddd',
        lastModified: new Date(),
        isVisible: true,
        nStartPoints: 2,
        map: mockMap,
    };
    const mockLobby = {
        code: '123',
        players: mockPlayers,
        isLocked: false,
        host: FORM_PLAYER_MOCK.name,
        game: mockGame,
        minPlayers: 1,
        maxPlayers: 2,
    };

    beforeEach(async () => {
        socketServiceSpy = jasmine.createSpyObj('SocketClientService', ['on', 'send', 'off']);
        inGameServiceSpy = jasmine.createSpyObj('InGameService', [], { lobby: mockLobby });

        await TestBed.configureTestingModule({
            imports: [PlayerListComponent],
            providers: [
                { provide: SocketClientService, useValue: socketServiceSpy },
                { provide: InGameService, useValue: inGameServiceSpy },
            ],
        }).compileComponents();

        
        fixture = TestBed.createComponent(PlayerListComponent);
        component = fixture.componentInstance;
        component.lobby = mockLobby;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should update player list', () => {
        const updatedPlayers: FormPlayer[] = [...mockPlayers, FORM_PLAYER_MOCK_2];
        const updatePlayerListCallback = socketServiceSpy.on.calls.argsFor(0)[1];
        updatePlayerListCallback(updatedPlayers);
        expect(component.inGameService.lobby).toEqual(mockLobby);
        expect(component.inGameService.lobby?.players).toEqual(updatedPlayers);
    });
    it('should check if player is organizer', () => {
        expect(component.isOrganizer(mockPlayers[0])).toBe(true);
        expect(component.isOrganizer(mockPlayers[1])).toBe(false);
    });
    it('should check if player is JV', () => {
        expect(component.isAi(mockPlayers[0])).toBe(false);
        expect(component.isAi(mockPlayers[1])).toBe(true);
    });
    it('should check if player is disconnected', () => {
        expect(component.isDisconnected(mockPlayers[0])).toBe(false);
        expect(component.isDisconnected(mockPlayers[1])).toBe(false);
    });
    it('should return false if no player on disconnected', () => {
        Object.defineProperty(component.inGameService, 'lobby', { value: null });
        expect(component.isDisconnected(mockPlayers[0])).toBeFalse();
    });
    it('should return the number of battles won by a player', () => {
        /* eslint-disable-next-line @typescript-eslint/no-magic-numbers */
        inGameServiceSpy.playerOrder = mockPlayers;
        expect(component.getPlayerBattlesWon('test')).toBe(1);
    });
    it('should return 0 battles won by a player if the player doesnt exist', () => {
        inGameServiceSpy.playerOrder = mockPlayers;
        expect(component.getPlayerBattlesWon('unknown')).toBe(0);
    });
    it('should be able to determine if player is in blue team', () => {
        inGameServiceSpy.blueTeam = [FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2];
        const FORM_PLAYER_MOCK_3 = { ...FORM_PLAYER_MOCK, name: 'aaa' };
        expect(component.isBlueTeam(FORM_PLAYER_MOCK)).toBeTrue();
        expect(component.isBlueTeam(FORM_PLAYER_MOCK_2)).toBeTrue();
        expect(component.isBlueTeam(FORM_PLAYER_MOCK_3)).toBeFalse();
    });
    it('should be able to determine if player is in red team', () => {
        inGameServiceSpy.redTeam = [FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2];
        const FORM_PLAYER_MOCK_3 = { ...FORM_PLAYER_MOCK, name: 'aaa' };
        expect(component.isRedTeam(FORM_PLAYER_MOCK)).toBeTrue();
        expect(component.isRedTeam(FORM_PLAYER_MOCK_2)).toBeTrue();
        expect(component.isRedTeam(FORM_PLAYER_MOCK_3)).toBeFalse();
    });
});
