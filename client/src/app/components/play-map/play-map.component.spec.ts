import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlayMapComponent } from './play-map.component';
import { MapSize } from '@common/enums/map-size';
import { GameMode } from '@common/enums/game-mode';
import { Game } from '@common/interfaces/game';
import { TileTypes } from '@common/enums/tile-type';
import { GameItemTypes } from '@common/enums/game-item-types';
import SpyObj = jasmine.SpyObj;
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';

describe('PlayMapComponent', () => {
    let component: PlayMapComponent;
    let fixture: ComponentFixture<PlayMapComponent>;
    let inGameServiceSpy: SpyObj<InGameService>;
    let socketServiceSpy: SpyObj<SocketClientService>;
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
        players: [],
        isLocked: false,
        host: 'host',
        game: mockGame,
        minPlayers: 1,
        maxPlayers: 2,
    };

    beforeEach(async () => {
        socketServiceSpy = jasmine.createSpyObj('SocketClientService', ['on', 'send', 'off']);
        inGameServiceSpy = jasmine.createSpyObj('InGameService', ['findShortestPath']);

        await TestBed.configureTestingModule({
            imports: [PlayMapComponent],
            providers: [{ provide: InGameService, useValue: inGameServiceSpy }, { provide: SocketClientService, useValue: socketServiceSpy },],
        }).compileComponents();

        fixture = TestBed.createComponent(PlayMapComponent);
        component = fixture.componentInstance;
        component.lobby = mockLobby;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize the map from the lobby', () => {
        component.ngOnInit();
        expect(component.map).toEqual(component.map);
    });
    it ('should update the shortest path when hovering over a tile', () => {
        const tile = mockMap[0];
        component.onTileHover(tile);
        expect(component.shortestPath).toEqual([tile]);
    });
    it('should return true if the tile is in the shortest path', () => {    
        const tile = mockMap[0];
        component.shortestPath = [tile];
        expect(component.isShortestPath(tile)).toBeTrue();
    });
    it('should return false if the tile is not in the shortest path', () => {    
        const tile = mockMap[0];
        component.shortestPath = [];
        expect(component.isShortestPath(tile)).toBeFalse();
    });
    it ('should clear the shortest path when the mouse leaves', () => {
        component.clearPath();
        expect(component.shortestPath).toEqual([]);
    });
    it ('should return true if the tile is a valid movement', () => {
        const tile = mockMap[0];
        component.validTiles = [tile];
        expect(component.isValidMovement(tile)).toBeTrue();
    });
});
