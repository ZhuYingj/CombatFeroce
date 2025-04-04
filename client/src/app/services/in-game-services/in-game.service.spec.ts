/* eslint-disable @typescript-eslint/no-explicit-any */ // pour acceder aux fonctions priver sans que le lint transforme les any en unkown
import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, Routes } from '@angular/router';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { ADDED_STAT_VALUE, DEFAULT_VALUE, FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2 } from '@common/constants/form-player-constants';
import {
    GENERIC_TILE_MOCK,
    MOCK_GAME,
    MOCK_LOBBY,
    MOCK_LOBBY_GET_REACHABLE,
    MOCK_LOBBY_PLAYER_NOT_ON_ICE,
    MOCK_LOBBY_PLAYER_ON_ICE,
    MOCK_LOBBY_SHORTEST_PATH,
    MOCK_LOBBY_UPDATE,
    MOCK_MAP
} from '@common/constants/mock-constants';
import { GET_REACHABLE_RESULT, GET_SHORTEST_PATH_RESULT, MOCK_MAP_RANDOM_ITEM } from '@common/constants/mock-map-constants';
import { GameItemTypes } from '@common/enums/game-item-types';
import { TileTypes } from '@common/enums/tile-type';
import { Tile } from '@common/interfaces/tile';
import { InGameService } from './in-game.service';
import SpyObj = jasmine.SpyObj;

const routes: Routes = [];
const THIRD_AVATAR = 3;
describe('InGameService', () => {
    let service: InGameService;
    let routerSpy: SpyObj<Router>;
    let socketServiceSpy: SpyObj<SocketClientService>;
    let map: any;

    beforeEach(() => {
        socketServiceSpy = jasmine.createSpyObj('SocketClientService', ['on', 'send', 'off']);
        routerSpy = jasmine.createSpyObj('Router', ['navigate']);
        TestBed.configureTestingModule({
            imports: [],
            providers: [
                { provide: SocketClientService, useValue: socketServiceSpy },
                { provide: Router, useValue: routerSpy },
                provideHttpClient(),
                provideRouter(routes),
            ],
        }).compileComponents();
        service = TestBed.inject(InGameService);
        map = MOCK_MAP;
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
        expect(service.selfPlayer?.stats.movement).toEqual(service.selfPlayer?.stats.speed);
        expect(socketServiceSpy.on).toHaveBeenCalled();
    });

    describe('Valid movements', () => {
        it('should return adjacentTiles', () => {
            const adjacentTiles = (service as any).getAdjacentTiles(GENERIC_TILE_MOCK, map);
            expect(adjacentTiles).toEqual([map[1], map[2]]);
        });
        it('should return true if you can move to tile', () => {
            const canMove = (service as any).canMoveToTile(GENERIC_TILE_MOCK, map[1]);
            expect(canMove).toBeTrue();
        });
        it('should return false if you can not move to Wall tile', () => {
            const mockTile = { type: TileTypes.Wall, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' };
            const canMove = (service as any).canMoveToTile(mockTile, map[3]);
            expect(canMove).toBeFalse();
        });
        it('should return false if you can not move to ClosedDoor', () => {
            const mockTile = { type: TileTypes.DoorClosed, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' };
            const canMove = (service as any).canMoveToTile(mockTile, map[3]);
            expect(canMove).toBeFalse();
        });
        it('should return false if you can not move to a tile with a player', () => {
            const mockTile = { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0', player: FORM_PLAYER_MOCK };
            const canMove = (service as any).canMoveToTile(mockTile, map[3]);
            expect(canMove).toBeFalse();
        });
    });

    describe('Debug mode', () => {
        it('should toggle debug mode if selfPlayer is HOST', () => {
            service.selfPlayer = FORM_PLAYER_MOCK;
            service.lobby = MOCK_LOBBY;
            service.isDebugMode = false;
            service.toggleDebugMode();
            expect(service.selfPlayer.name).toEqual(service.lobby.host);
            expect(socketServiceSpy.send).toHaveBeenCalledWith('toggleDebugMode', { lobbyCode: '0000', isDebugMode: true });
        });

        it('should not toggle debug mode if the player is not the host', () => {
            service.lobby = MOCK_LOBBY;
            service.selfPlayer = { ...FORM_PLAYER_MOCK };
            service.selfPlayer.name = 'notHost';
            service.toggleDebugMode();
            expect(socketServiceSpy.send).not.toHaveBeenCalled();
        });
    });

    it('should set the players movement equal to its speed', () => {
        service.selfPlayer = FORM_PLAYER_MOCK;
        service.calculateRemainingMovement();
        expect(service.selfPlayer?.stats.movement).toEqual(service.selfPlayer.stats.speed);
    });

    it('all attributes should reset after clearData', () => {
        service.lobby = MOCK_LOBBY;
        service.selfPlayer = FORM_PLAYER_MOCK;
        service.selectedAvatarIndex = 5;
        service.usedAvatars = [1, 2, THIRD_AVATAR];
        service.isJoinLobbyPage = true;
        service.clearData();
        expect(service.selfPlayer).toBeNull();
        expect(service.lobby).toBeNull();
        expect(service.selectedAvatarIndex).toBeNull();
        expect(service.usedAvatars).toEqual([]);
        expect(service.isJoinLobbyPage).toBeFalse();
    });

    describe('Algorithms', () => {
        it('should return all possible moves', () => {
            service.lobby = { ...MOCK_LOBBY_GET_REACHABLE };
            service.selfPlayer = FORM_PLAYER_MOCK;
            service.calculateRemainingMovement();
            const moves = service.getReachableTiles();
            expect(moves.length).toEqual(GET_REACHABLE_RESULT.length);
            GET_REACHABLE_RESULT.forEach((tile) => {
                expect(moves).toContain(jasmine.objectContaining(tile));
            });
        });

        it('should return the shortest cost path', () => {
            const tileEnd: Tile = { type: TileTypes.Ice, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' };
            service.lobby = { ...MOCK_LOBBY_SHORTEST_PATH };
            service.selfPlayer = { ...FORM_PLAYER_MOCK };
            service.calculateRemainingMovement();
            const moves = service.findShortestPath(service.selfPlayer, tileEnd, service.lobby.game.map);
            expect(moves.length).toEqual(GET_SHORTEST_PATH_RESULT.length);
            GET_SHORTEST_PATH_RESULT.forEach((tile) => {
                expect(moves).toContain(jasmine.objectContaining(tile));
            });
        });

        it('should return an empty arry if the player is not in the map', () => {
            const tileEnd: Tile = { type: TileTypes.Ice, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' };
            service.lobby = { ...MOCK_LOBBY_SHORTEST_PATH };
            service.selfPlayer = { ...FORM_PLAYER_MOCK_2 };
            service.calculateRemainingMovement();
            const moves = service.findShortestPath(service.selfPlayer, tileEnd, service.lobby.game.map);
            expect(moves).toEqual([]);
        });
    });

    it('should set the ice effect if player is on ice', () => {
        service.selfPlayer = { ...FORM_PLAYER_MOCK };
        service.selfPlayer.isAffectedByIce = false;
        service.lobby = { ...MOCK_LOBBY_PLAYER_ON_ICE };
        service.setIceEffect();
        expect(service.selfPlayer.stats.attack).toEqual(DEFAULT_VALUE - ADDED_STAT_VALUE);
        expect(service.selfPlayer.stats.defense).toEqual(DEFAULT_VALUE - ADDED_STAT_VALUE);
        expect(service.selfPlayer.isAffectedByIce).toBeTrue();
    });

    it('should not set the ice effect if payer not on ice', () => {
        service.selfPlayer = { ...FORM_PLAYER_MOCK };
        service.selfPlayer.stats = { ...FORM_PLAYER_MOCK.stats, attack: DEFAULT_VALUE, defense: DEFAULT_VALUE };
        service.selfPlayer.isAffectedByIce = false;
        service.lobby = { ...MOCK_LOBBY_PLAYER_NOT_ON_ICE };
        service.setIceEffect();
        expect(service.selfPlayer.stats.attack).toEqual(DEFAULT_VALUE);
        expect(service.selfPlayer.stats.defense).toEqual(DEFAULT_VALUE);
        expect(service.selfPlayer.isAffectedByIce).toBeFalse();
    });

    it('should initialize the turn to the first player in the lobby', () => {
        service.lobby = { ...MOCK_LOBBY };
        service.initializeTurnOrder();
        expect(service.currentActivePlayer).toEqual(service.lobby.players[0]);
    });

    it('should update the game on updateGame socket event', () => {
        service.lobby = { ...MOCK_LOBBY };
        socketServiceSpy.on.and.callFake((event: string, action: (updatedGame: any) => void) => {
            if (event === 'updateGame') action(MOCK_LOBBY_UPDATE);
        });
        service['handleUpdateGame']();
        expect(service.lobby).toEqual(MOCK_LOBBY_UPDATE);
    });

    it('should update the debug mode', () => {
        service.lobby = { ...MOCK_LOBBY };
        socketServiceSpy.on.and.callFake((event: string, action: (data: any) => void) => {
            if (event === 'debugModeToggled') action({ lobbyCode: '0000', isDebugMode: true, message: 'Debug mode toggled' });
        });
        service['handleDebugUpdates']();
        expect(service.isDebugMode).toBeTrue();
    });

    it('should return boolean is in combat', () => {
        service.selfPlayer = { ...FORM_PLAYER_MOCK };
        service.lobby = { ...MOCK_LOBBY };
        service.inCombatPlayers = [FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2];
        expect(service.isInCombat).toBeTrue();
    });

    it('should save start point tile', () => {
        const resultTile: Tile = { type: TileTypes.Generic, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2', player: FORM_PLAYER_MOCK};
        service.selfPlayer = { ...FORM_PLAYER_MOCK };
        service.lobby = { ...MOCK_LOBBY_PLAYER_NOT_ON_ICE };
        service.getStartPointTile();
        expect(service.startPointTile).toEqual(resultTile);
    });

    it('should save start point tile', () => {
        service.lobby = { ...MOCK_LOBBY };
        service.lobby.players[0] = { ... {...FORM_PLAYER_MOCK,
            battleCount: 1,
            evadeCount: 2,
            victoryCount: 3,
            defeatCount: 4,
            totalHealthLost: 5,
            totalDamageDealt: 6,
            totalItemsPicked: 7,
            percentageTilesVisited: 8,
        }};
        service.resetPlayerStats();
        expect(service.lobby.players[0].stats.battleCount).toEqual(0);
    });

    it('should transformRandomObjects on the map and return the new map', () => {
        const updatedMap = service.transformRandomObjects({ ...MOCK_GAME, map: MOCK_MAP_RANDOM_ITEM });
        expect(updatedMap[3].object?.type).not.toEqual(GameItemTypes.Random);
    });


    /*it('should disable debugMode when the host quits the game', () => {
        service.lobby = { ...MOCK_LOBBY_TWO_PLAYERS };
        service.lobby.host = FORM_PLAYER_MOCK.name;
        service.isDebugMode = true;
        service['numberOfPlayers'] = 2;
        socketServiceSpy.on.and.callFake((event: string, action: (player: any) => void) => {
            if (event === 'guestLeftGame') action(FORM_PLAYER_MOCK);
        });
        service['handleGuestLeftGame']();
        expect(service.isDebugMode).toBeFalse();
    });*/
});
