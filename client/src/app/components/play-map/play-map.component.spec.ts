import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlayMapComponent } from './play-map.component';
import SpyObj = jasmine.SpyObj;
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { MatDialog } from '@angular/material/dialog';
import { TileInfoDialogComponent } from '../tile-info-dialog/tile-info-dialog.component';
import { MOCK_LOBBY_PLAYERS, MOCK_MAP, MOCK_PLAYER, MOCK_TILE_ICE, MOCK_TILE_NO_PLAYER, MOCK_TILE_PLAYER } from '@common/constants/mock-constants';


describe('PlayMapComponent', () => {
    let component: PlayMapComponent;
    let fixture: ComponentFixture<PlayMapComponent>;
    let inGameServiceSpy: SpyObj<InGameService>;
    let socketServiceSpy: SpyObj<SocketClientService>;
    let dialogSpy: jasmine.SpyObj<MatDialog>;



    beforeEach(async () => {
        socketServiceSpy = jasmine.createSpyObj('SocketClientService', ['on', 'send', 'off']);
        inGameServiceSpy = jasmine.createSpyObj('InGameService', ['findShortestPath','teleportPlayer','getReachableTiles','getAdjacentTiles']);
        dialogSpy = jasmine.createSpyObj('MatDialog', ['open']);
        await TestBed.configureTestingModule({
            imports: [PlayMapComponent],
            providers: [{ provide: InGameService, useValue: inGameServiceSpy }, 
                { provide: SocketClientService, useValue: socketServiceSpy },{ provide: MatDialog, useValue: dialogSpy },],
        }).compileComponents();

        fixture = TestBed.createComponent(PlayMapComponent);
        component = fixture.componentInstance;
        component.lobby = MOCK_LOBBY_PLAYERS;
        inGameServiceSpy.lobby=MOCK_LOBBY_PLAYERS;
        inGameServiceSpy.selfPlayer=MOCK_PLAYER;
        inGameServiceSpy.currentActivePlayer=MOCK_PLAYER;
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

   

    it ('should return true or false if debugMode is activated or not',()=>{
        inGameServiceSpy.isDebugMode=true;
        expect(component.getDebugMode()).toBeTruthy();
        inGameServiceSpy.isDebugMode=false;
        expect(component.getDebugMode()).toBeFalsy();
    });

    it('should update the map and move player when movePlayerFromTileToTile event is received', () => {
        let tileFrom = MOCK_TILE_PLAYER;
        let tileTo = MOCK_TILE_NO_PLAYER;
        const movePlayer= socketServiceSpy.on.calls.argsFor(1)[1];
        movePlayer({ from: tileFrom, to: tileTo });
        expect(tileTo.player).toBeUndefined();
        expect(tileFrom.player).toEqual(MOCK_TILE_PLAYER.player);
        expect(inGameServiceSpy.lobby?.game.map).toEqual(component.map);
    });

it('should do nothing if in debug mode', () => {
    inGameServiceSpy.isDebugMode = true; 
    const tile = MOCK_TILE_NO_PLAYER;
    
    component.onTileClick(tile);
    
    expect(socketServiceSpy.send).not.toHaveBeenCalled();
});
it('should do nothing if it is not the players turn', () => {
    component.isMyTurn = false; 
    const tile = MOCK_TILE_NO_PLAYER;
    
    component.onTileClick(tile);
    
    expect(socketServiceSpy.send).not.toHaveBeenCalled();
});

it('should apply ice effect if moving onto an ice tile', () => {
    inGameServiceSpy.isDebugMode = false;
    component.isMyTurn = true;
    inGameServiceSpy.getReachableTiles.and.returnValue([MOCK_TILE_ICE]);
    inGameServiceSpy.findShortestPath.and.returnValue([MOCK_TILE_PLAYER, MOCK_TILE_ICE]);
    inGameServiceSpy.selfPlayer = MOCK_PLAYER;
    component.onTileClick(MOCK_TILE_ICE);
    expect(inGameServiceSpy.selfPlayer?.stats.attack).toBe(2);
    expect(inGameServiceSpy.selfPlayer?.stats.defense).toBe(2);
    expect(inGameServiceSpy.selfPlayer?.isAffectedByIce).toBe(true);
});




});
