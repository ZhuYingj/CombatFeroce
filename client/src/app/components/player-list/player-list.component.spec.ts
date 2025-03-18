import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { GameItemTypes } from '@common/enums/game-item-types';
import { GameMode } from '@common/enums/game-mode';
import { MapSize } from '@common/enums/map-size';
import { TileTypes } from '@common/enums/tile-type';
import { FormPlayer, Stats } from '@common/interfaces/form-player';
import { Game } from '@common/interfaces/game';
import { PlayerListComponent } from './player-list.component';

import SpyObj = jasmine.SpyObj;

describe('PlayerListComponent', () => {
    let component: PlayerListComponent;
    let fixture: ComponentFixture<PlayerListComponent>;
    let socketServiceSpy: SpyObj<SocketClientService>;
    let inGameServiceSpy: SpyObj<InGameService>;

    const mockStats: Stats = {
        health: 2,
        speed: 3,
        attack: 3,
        defense: 3,
        battlesWon: 3,
    };

    const mockPlayers: FormPlayer[] = [
        {
            name: 'host',
            imageAvatarUrl: '',
            stats: mockStats,
            dice4Value: '',
            dice6Value: '',
        },
        {
            name: 'AI',
            imageAvatarUrl: '',
            stats: mockStats,
            dice4Value: '',
            dice6Value: '',
        },
    ];
    const mockMap = [
        { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
        { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
        { type: TileTypes.GENERIC, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
        {
            type: TileTypes.GENERIC,
            position: { x: 1, y: 1 },
            hasObject: true,
            object: {
                type: GameItemTypes.STARTPOINT,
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
        size: MapSize.SMALL,
        mode: GameMode.CLASSIC,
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
        host: 'host',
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
        const updatedPlayers: FormPlayer[] = [
            ...mockPlayers,
            {
                name: 'otherPlayer',
                imageAvatarUrl: '',
                stats: mockStats,
                dice4Value: '',
                dice6Value: '',
            },
        ];
        const updatePlayerListCallback = socketServiceSpy.on.calls.argsFor(0)[1];
        updatePlayerListCallback(updatedPlayers);
        expect(component.inGameService.lobby).toEqual(mockLobby);
        expect(component.inGameService.lobby?.players).toEqual(updatedPlayers);
    });
    it('should check if player is organizer', () => {
        expect(component.isOrganizer(mockPlayers[0])).toBe(true);
        expect(component.isOrganizer(mockPlayers[1])).toBe(false);
    });
    it('should check if player is AI', () => {
        expect(component.isAi(mockPlayers[0])).toBe(false);
        expect(component.isAi(mockPlayers[1])).toBe(true);
    });
    it('should check if player is disconnected', () => {
        expect(component.isDisconnected(mockPlayers[0])).toBe(false);
        expect(component.isDisconnected(mockPlayers[1])).toBe(false);
    });
    it('should return the number of battles won by a player', () => {
        /* eslint-disable-next-line @typescript-eslint/no-magic-numbers */
        expect(component.getPlayerbattlesWon('host')).toBe(3);
    });
    it('should return 0 battles won by a player if the player doesnt exist', () => {
        expect(component.getPlayerbattlesWon('unknown')).toBe(0);
    });
});
