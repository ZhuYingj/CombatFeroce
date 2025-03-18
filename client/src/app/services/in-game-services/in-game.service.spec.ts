import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, Routes } from '@angular/router';
import { FORM_PLAYER_MOCK } from '@common/constants/form-player-constants';
import { MOCK_LOBBY, MOCK_MAP } from '@common/constants/mock-constants';
import { TileTypes } from '@common/enums/tile-type';
import { SocketClientService } from '../socket-client-service/socket-client.service';
import { InGameService } from './in-game.service';
import SpyObj = jasmine.SpyObj;
const routes: Routes = [];
describe('InGameService', () => {
    let service: InGameService;
    let routerSpy: SpyObj<Router>;
    let socketServiceSpy: SpyObj<SocketClientService>;
    const mockPlayer = {name:'test',imageAvatarUrl:'', stats:{health:6, speed:4, attack:4, defense:4}, dice4Value:'4', dice6Value:'6'};
    const genericMockTile = { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' };

    beforeEach(() => {
        socketServiceSpy = jasmine.createSpyObj('SocketClientService', ['on', 'send', 'off']);
        routerSpy = jasmine.createSpyObj('Router', ['navigate']);
        socketServiceSpy.on.and.callFake(() => {});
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
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
        expect(service.selfPlayer?.stats.movement).toEqual(service.selfPlayer?.stats.speed);
        expect(socketServiceSpy.on).toHaveBeenCalled();
    });
    
    describe('Valid movements and shortest path', () => {

        it ('should return adjacentTiles', () => {
            const map = MOCK_MAP;
            const adjacentTiles = (service as any).getAdjacentTiles(genericMockTile, map);
            expect(adjacentTiles).toEqual([
                map[1],
                map[2],
            ]);
        });
        it ('should return true if you can move to tile',()=>{
            const map = MOCK_MAP;
            const canMove = (service as any).canMoveToTile(genericMockTile, map[1]);
            expect(canMove).toBeTrue();
        });
        it ('should return false if you can not move to WALL tile',()=>{
            const map = MOCK_MAP;
            const mockTile= { type: TileTypes.WALL, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' };
            const canMove = (service as any).canMoveToTile(mockTile, map[3]);
            expect(canMove).toBeFalse();
        });
        it ('should return false if you can not move to CLOSED_DOOR',()=>{
            const map = MOCK_MAP;
            const mockTile= { type: TileTypes.DOOR_CLOSED, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' };
            const canMove = (service as any).canMoveToTile(mockTile, map[3]);
            expect(canMove).toBeFalse();
        });
        it ('should return false if you can not move to a tile with a player',()=>{
            const map = MOCK_MAP;
            const mockTile= { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' ,player:FORM_PLAYER_MOCK};
            const canMove = (service as any).canMoveToTile(mockTile, map[3]);
            expect(canMove).toBeFalse();
        });
    });

    describe('Debug mode', () => {
        it ('should toggle debug mode if selfPlayer is HOST', () => {
            service.selfPlayer = mockPlayer;
            service.lobby = MOCK_LOBBY;
            service.toggleDebugMode();
            expect(service.isDebugMode).toBeTrue();
        });

        it ('should not toggle debug mode if the player is not the host', () => {
            service.isDebugMode = false;
            service.lobby = MOCK_LOBBY;
            service.lobby.host = 'another';
            service.toggleDebugMode();
            expect(service.isDebugMode).toBeFalse();
        });

    });
    it ('should set battlesWon to 0 of every player in the lobby', () => {
        service.lobby = MOCK_LOBBY;
        service.setBattlesWon();
        service.lobby!.players.forEach(player => {
            expect(player.stats.battlesWon).toBe(0);
        });
    });

    it('should set the players movement equal to its speed',()=>{
        service.selfPlayer=mockPlayer;
        service.calculateRemainingMovement();
        expect(service.selfPlayer?.stats.movement).toEqual(service.selfPlayer.stats.speed);
    });
    
    // it ('should set the correct number of movement points to the player', () => {
    //     service = new InGameService();
    //     service.selfPlayer = FORM_PLAYER_MOCK;
    //     service.selfPlayer.stats.movement = service.selfPlayer.stats.speed;
    //     expect(service.selfPlayer.stats.movement).toEqual(5);    
    // });

    it('all attributes should reset after clearData', () => {
        service.lobby = MOCK_LOBBY;
        service.selfPlayer = FORM_PLAYER_MOCK;
        service.selectedAvatarIndex = 5;
        service.usedAvatars = [1, 2, 3];
        service.isJoinLobbyPage = true;
        service.clearData();
        expect(service.selfPlayer).toBeNull();
        expect(service.lobby).toBeNull();
        expect(service.selectedAvatarIndex).toBeNull();
        expect(service.usedAvatars).toEqual([]);
        expect(service.isJoinLobbyPage).toBeFalse();
    });

    describe('Algorithms', () => {
        it ('should return all possible moves', () => {
            service.selfPlayer = mockPlayer;
            service.lobby = MOCK_LOBBY;
            service.toggleDebugMode();
            expect(service.isDebugMode).toBeTrue();
        });

        it ('should not toggle debug mode if the player is not the host', () => {
            service.isDebugMode = false;
            service.lobby = MOCK_LOBBY;
            service.lobby.host = 'another';
            service.toggleDebugMode();
            expect(service.isDebugMode).toBeFalse();
        });

    });

});
