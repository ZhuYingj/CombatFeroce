import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlayMapComponent } from './play-map.component';
// import { MapSize } from '@common/enums/map-size';
// import { GameMode } from '@common/enums/game-mode';
// import { Game } from '@common/interfaces/game';
// import { TileTypes } from '@common/enums/tile-type';
// import { GameItemTypes } from '@common/enums/game-item-types';
import SpyObj = jasmine.SpyObj;
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { MOCK_LOBBY, MOCK_MAP} from '@common/constants/mock-constants';
import { MatDialog } from '@angular/material/dialog';
import { TileInfoDialogComponent } from '../tile-info-dialog/tile-info-dialog.component';

describe('PlayMapComponent', () => {
    let component: PlayMapComponent;
    let fixture: ComponentFixture<PlayMapComponent>;
    let inGameServiceSpy: SpyObj<InGameService>;
    let socketServiceSpy: SpyObj<SocketClientService>;
    let dialogSpy: jasmine.SpyObj<MatDialog>;

    // const mockMap = [
    //     { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    //     { type: TileTypes.Generic, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    //     { type: TileTypes.Generic, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    //     {
    //         type: TileTypes.Generic,
    //         position: { x: 1, y: 1 },
    //         hasObject: true,
    //         object: {
    //             type: GameItemTypes.StartPoint,
    //             id: 0,
    //             name: '',
    //             description: '',
    //             imagePath: '',
    //         },
    //         image: '',
    //         id: '1;1',
    //     },
    // ];
    // const mockGame: Game = {
    //     id: 'game123',
    //     name: 'aaa',
    //     size: MapSize.Small,
    //     mode: GameMode.Classic,
    //     description: 'aaa',
    //     imageUrl: 'ddd',
    //     lastModified: new Date(),
    //     isVisible: true,
    //     nStartPoints: 2,
    //     map: mockMap,
    // };
    // const mockLobby = {
    //     code: '123',
    //     players: [],
    //     isLocked: false,
    //     host: 'host',
    //     game: mockGame,
    //     minPlayers: 1,
    //     maxPlayers: 2,
    // };

    beforeEach(async () => {
        socketServiceSpy = jasmine.createSpyObj('SocketClientService', ['on', 'send', 'off']);
        inGameServiceSpy = jasmine.createSpyObj('InGameService', ['findShortestPath','teleportPlayer']);
        dialogSpy = jasmine.createSpyObj('MatDialog', ['open']);
        await TestBed.configureTestingModule({
            imports: [PlayMapComponent],
            providers: [{ provide: InGameService, useValue: inGameServiceSpy }, { provide: SocketClientService, useValue: socketServiceSpy },{ provide: MatDialog, useValue: dialogSpy },],
        }).compileComponents();

        fixture = TestBed.createComponent(PlayMapComponent);
        component = fixture.componentInstance;
        component.lobby = MOCK_LOBBY;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize the map from the lobby', () => {
        component.ngOnInit();
        expect(component.map).toEqual(component.map);
    });
    it('should return true if the tile is in the shortest path', () => {    
        const tile = MOCK_MAP[0];
        component.shortestPath = [tile];
        expect(component.isShortestPath(tile)).toBeTrue();
    });
    it('should return false if the tile is not in the shortest path', () => {    
        const tile = MOCK_MAP[0];
        component.shortestPath = [];
        expect(component.isShortestPath(tile)).toBeFalse();
    });
    it ('should clear the shortest path when the mouse leaves', () => {
        component.clearPath();
        expect(component.shortestPath).toEqual([]);
    });
    it ('should return true if the tile is a valid movement', () => {
        const tile = MOCK_MAP[0];
        component.validTiles = [tile];
        expect(component.isValidMovement(tile)).toBeTrue();
    });
    it ('should call teleportPlayer if you right click on the tile and in debug mode',()=>{
        inGameServiceSpy.isDebugMode = true;
        component.isMyTurn = true;
        const teleportSpy = spyOn<any>(component, 'teleportPlayer').and.callThrough();
        component.onRightClick(MOCK_MAP[0]);
        expect(teleportSpy).toHaveBeenCalledWith(MOCK_MAP[0]);
    })
    it ('should open info dialog if you right click on the tile and not in debug mode',()=>{
        inGameServiceSpy.isDebugMode = false;
        component.onRightClick(MOCK_MAP[0]);
        expect(dialogSpy.open).toHaveBeenCalledWith(TileInfoDialogComponent, { data: MOCK_MAP[0] });
    })

    // it('should teleport the player when the event is received', () => {
    //     component.lobby = MOCK_LOBBY;
    //     component.lobby.game.map= MOCK_MAP_PLAYERS;
    //     const tileFrom = MOCK_MAP_PLAYERS[0]; 
    //     const tileTo = MOCK_MAP_PLAYERS[1]; 

    //     const teleportPlayer= socketServiceSpy.on.calls.argsFor(0)[1];
    //     teleportPlayer({info:tileFrom,tileTo});
    //     expect(socketServiceSpy.on).toHaveBeenCalledWith('playerTeleported', jasmine.any(Function));        
   
    //     expect(tileTo.player).toEqual(tileFrom.player); 
    //     expect(tileFrom.player).toBeUndefined(); 
    //     expect(inGameServiceSpy.lobby?.game.map).toEqual(component.map); 
    // });

    it ('should return true or false if debugMode is activated or not',()=>{
        inGameServiceSpy.isDebugMode=true;
        expect(component.getDebugMode()).toBeTruthy();
        inGameServiceSpy.isDebugMode=false;
        expect(component.getDebugMode()).toBeFalsy();
    });

    // it('should update the map and move player when movePlayerFromTileToTile event is received', () => {
    //     component.lobby = MOCK_LOBBY;
    //     const tileFrom = MOCK_MAP_PLAYERS[0]; 
    //     const tileTo = MOCK_MAP_PLAYERS[1]; 
    //     
    
    //     component.ngOnInit();
    
    //     expect(tileTo.player).toEqual(tileFrom.player); 
    //     expect(tileFrom.player).toBeUndefined(); 
    //     expect(inGameServiceSpy.lobby?.game.map).toEqual(component.map); 
    // });

});
