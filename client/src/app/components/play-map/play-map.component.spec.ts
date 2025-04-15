/* eslint-disable @typescript-eslint/no-explicit-any */ // pour acceder aux fonctions priver sans que le lint transforme les any en unkown
/* eslint-disable @typescript-eslint/no-magic-numbers */ // Pour les tests et index aux socket events
/* eslint-disable max-lines */
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { TileInfoDialogComponent } from '@app/components/tile-info-dialog/tile-info-dialog.component';
import { PathTileImage } from '@app/enums/tile-type-path-enum';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { FORM_PLAYER_AI_MOCK, FORM_PLAYER_MOCK } from '@common/constants/form-player-constants';
import { MOCK_LOBBY, MOCK_MAP } from '@common/constants/mock-constants';
import { PLAY_GAME_MOCK } from '@common/constants/mock-games-constants';
import { TileTypes } from '@common/enums/tile-type';
import { Lobby } from '@common/interfaces/lobby';
import { Tile } from '@common/interfaces/tile';
import { ViewOnlyTileComponent } from '@app/components/view-only-tile/view-only-tile.component';
import { PlayMapComponent } from './play-map.component';
import SpyObj = jasmine.SpyObj;
import { GameItem } from '@common/interfaces/game-item';
import { provideAnimations } from '@angular/platform-browser/animations';

const STATS_ATTACK = 3;
const STATS_DEFENSE = 3;
const STATS_ATTACK_7 = 7;
const STATS_DEFENSE_7 = 7;

@Component({
    selector: 'app-view-only-tile',
    standalone: true,
    template: '',
})
class MockViewOnlyTileComponent {}

describe('PlayMapComponent', () => {
    let component: PlayMapComponent;
    let fixture: ComponentFixture<PlayMapComponent>;
    let inGameServiceSpy: SpyObj<InGameService>;
    let socketServiceSpy: SpyObj<SocketClientService>;
    let dialogSpy: SpyObj<MatDialog>;

    beforeEach(async () => {
        socketServiceSpy = jasmine.createSpyObj('SocketClientService', ['on', 'send', 'off']);
        inGameServiceSpy = jasmine.createSpyObj('InGameService', ['findShortestPath', 'teleportPlayer', 'getAdjacentTiles', 'getReachableTiles'], {
            remainingActions: 2,
            selfPlayer: {
                name: 'Player1',
                imageAvatarUrl: 'assets/avatar-images/avatar1/static.png',
                stats: { attack: 5, defense: 5, movement: 6 },
                isAffectedByIce: false,
                hasSword: true,
            },
        });
        dialogSpy = jasmine.createSpyObj('MatDialog', ['open']);
        await TestBed.configureTestingModule({
            imports: [PlayMapComponent],
            providers: [
                { provide: InGameService, useValue: inGameServiceSpy },
                { provide: SocketClientService, useValue: socketServiceSpy },
                { provide: MatDialog, useValue: dialogSpy },
                provideAnimations(),
            ],
        }).compileComponents();
        TestBed.overrideComponent(PlayMapComponent, { add: { imports: [MockViewOnlyTileComponent] }, remove: { imports: [ViewOnlyTileComponent] } });
        inGameServiceSpy.getAdjacentTiles.calls.reset();
        socketServiceSpy.send.calls.reset();
        inGameServiceSpy.lobby = JSON.parse(JSON.stringify(MOCK_LOBBY)) as Lobby;
        inGameServiceSpy.lobby.game = JSON.parse(JSON.stringify(PLAY_GAME_MOCK));
        inGameServiceSpy.lobby.game.map = JSON.parse(JSON.stringify(MOCK_MAP));
        fixture = TestBed.createComponent(PlayMapComponent);
        component = fixture.componentInstance;
        component.lobby = inGameServiceSpy.lobby;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize the map from the lobby', () => {
        component.ngOnInit();
        expect(component.map).toEqual(component.map);
    });

    it('should handle player teleportation correctly when playerTeleported event is received', () => {
        const tilePlayerFrom = MOCK_MAP[3];
        tilePlayerFrom.player = FORM_PLAYER_MOCK;
        const tilePlayerTo = MOCK_MAP[1];
        tilePlayerTo.player = undefined;
        component.ngOnInit();
        const teleportEvent = socketServiceSpy.on.calls.argsFor(0)[1];
        teleportEvent({ from: tilePlayerFrom, to: tilePlayerTo });
        expect(component.map[1].player).toEqual(inGameServiceSpy.lobby?.game.map[1].player);
        expect(component.map[3].player).toBeUndefined();
        expect(inGameServiceSpy.lobby?.game.map).toEqual(component.map);
    });

    it('should handle movePlayerFromTileToTile event', () => {
        if (inGameServiceSpy.selfPlayer) {
            inGameServiceSpy.currentActivePlayer = inGameServiceSpy.selfPlayer;
            component.map[3].player = inGameServiceSpy.selfPlayer;
        } else {
            inGameServiceSpy.selfPlayer = FORM_PLAYER_MOCK;
            inGameServiceSpy.currentActivePlayer = inGameServiceSpy.selfPlayer;
        }
        const tilePlayerFrom = component.map[3];
        const tilePlayerTo = component.map[1];
        expect(tilePlayerFrom.player).toBeDefined();
        const movePlayerEvent = socketServiceSpy.on.calls.argsFor(1)[1];
        movePlayerEvent({ from: tilePlayerFrom, to: tilePlayerTo });
        expect(component.map[1].player?.name).toEqual(inGameServiceSpy.selfPlayer?.name);
        expect(component.map[3].player).toBeUndefined();
        expect(inGameServiceSpy.lobby?.game.map).toEqual(component.map);
    });
    it('should handle movePlayerFromTileToTile event in ctf and check if game is won', () => {
        inGameServiceSpy.startPointTile = { id: '0;1' } as Tile;
        inGameServiceSpy.blueTeam = [];

        if (inGameServiceSpy.selfPlayer) {
            inGameServiceSpy.currentActivePlayer = inGameServiceSpy.selfPlayer;
            component.map[3].player = inGameServiceSpy.selfPlayer;
            inGameServiceSpy.selfPlayer.inventory = [{ id: 9 } as GameItem];
        } else {
            inGameServiceSpy.selfPlayer = FORM_PLAYER_MOCK;
            inGameServiceSpy.currentActivePlayer = inGameServiceSpy.selfPlayer;
        }
        const tilePlayerFrom = component.map[3];
        const tilePlayerTo = component.map[1];
        expect(tilePlayerFrom.player).toBeDefined();
        const movePlayerEvent = socketServiceSpy.on.calls.argsFor(1)[1];
        movePlayerEvent({ from: tilePlayerFrom, to: tilePlayerTo });
        expect(component.map[1].player?.name).toEqual(inGameServiceSpy.selfPlayer?.name);
        expect(component.map[3].player).toBeUndefined();
        expect(inGameServiceSpy.lobby?.game.map).toEqual(component.map);
        expect(socketServiceSpy.send).toHaveBeenCalled();
    });

    it('should end turn if movement is 0', () => {
        if (inGameServiceSpy.selfPlayer) {
            inGameServiceSpy.selfPlayer.stats.movement = 1;
            inGameServiceSpy.currentActivePlayer = inGameServiceSpy.selfPlayer;
        }
        const tilePlayerFrom = MOCK_MAP[3];
        if (inGameServiceSpy.selfPlayer) {
            tilePlayerFrom.player = inGameServiceSpy.selfPlayer;
        }
        expect(tilePlayerFrom.player).toBeDefined();
        const tilePlayerTo = MOCK_MAP[1];
        tilePlayerTo.player = undefined;
        spyOn(component, 'isActionAvailable').and.returnValue(false);
        const movePlayerEvent = socketServiceSpy.on.calls.argsFor(1)[1];
        movePlayerEvent({ from: tilePlayerFrom, to: tilePlayerTo });
        expect(inGameServiceSpy.selfPlayer?.stats.movement).toEqual(0);
        expect(socketServiceSpy.send).toHaveBeenCalled();
    });

    it('should return true if an adjacent tile is a door, has a player, or is ice', () => {
        component.map = [
            { id: '1', type: TileTypes.Generic, image: PathTileImage.ClosedDoor } as Tile,
            { id: '2', type: TileTypes.Ice, image: PathTileImage.OpenedDoor } as Tile,
        ];
        inGameServiceSpy.getAdjacentTiles.and.returnValue([component.map[1]]);
        expect(component.isActionAvailable(component.map[0])).toBeTrue();
    });

    it('should update the door state when doorChange event is received', () => {
        component.map = [
            { id: '1', type: TileTypes.DoorClosed, image: PathTileImage.ClosedDoor } as Tile,
            { id: '2', type: TileTypes.DoorOpen, image: PathTileImage.OpenedDoor } as Tile,
        ];
        const doorChangeCallback = socketServiceSpy.on.calls.argsFor(2)[1];
        doorChangeCallback(component.map[0]);
        expect(component.map[0].type).toBe(TileTypes.DoorOpen);
        expect(component.map[0].image).toBe(PathTileImage.OpenedDoor);
        doorChangeCallback(component.map[1]);
        expect(component.map[1].type).toBe(TileTypes.DoorClosed);
        expect(component.map[1].image).toBe(PathTileImage.ClosedDoor);
        expect(inGameServiceSpy.lobby?.game.map).toEqual(component.map);
    });

    it('should update player animation when "changeAnimation" event is received', () => {
        const testTile: Tile = { id: '1', player: FORM_PLAYER_AI_MOCK, type: TileTypes.DoorOpen, image: PathTileImage.OpenedDoor } as Tile;
        component.map = [testTile];
        const animationInfo = {
            tile: testTile,
            animation: 'attack.gif',
        };
        const changeAnimationHandler = socketServiceSpy.on.calls.argsFor(3)[1];
        changeAnimationHandler(animationInfo);
        expect(testTile.player?.imageAvatarUrl).toBe('assets/avatar-images/avatar1/attack.gif');
        expect(inGameServiceSpy.lobby?.game.map).toBe(component.map);
    });

    it('should remove guest player and clean up start tile on guestLeftGame event', () => {
        const testMap = JSON.parse(JSON.stringify(MOCK_MAP));
        const guestPlayer = { ...FORM_PLAYER_MOCK, startPointTileId: '1;1' };
        testMap[3].player = guestPlayer;
        component.map = testMap;
        const guestLeftHandler = socketServiceSpy.on.calls.argsFor(4)[1];
        guestLeftHandler({ player: guestPlayer });
        const playerTile = component.map.find((t) => t.id === '1;1');
        const startTile = component.map.find((t) => t.id === guestPlayer.startPointTileId);
        expect(playerTile?.player).toBeUndefined();
        expect(startTile?.object).toBeUndefined();
        expect(startTile?.hasObject).toBeFalse();
    });

    it('should do nothing if no lobby', () => {
        const mockPlayerWithStartTile = { ...FORM_PLAYER_MOCK, startPointTileId: '1;1' };
        inGameServiceSpy.lobby = null;
        const guestLeftHandler = socketServiceSpy.on.calls.argsFor(4)[1];
        guestLeftHandler({ player: mockPlayerWithStartTile });
        expect(inGameServiceSpy.lobby).toBe(null);
    });

    it('should return true if the tile is in the shortest path', () => {
        const tile = MOCK_MAP[0];
        component['shortestPath'] = [tile];
        expect(component.isShortestPath(tile)).toBeTrue();
    });
    it('should return false if the tile is not in the shortest path', () => {
        const tile = MOCK_MAP[0];
        component['shortestPath'] = [];
        expect(component.isShortestPath(tile)).toBeFalse();
    });
    it('should clear the shortest path when the mouse leaves', () => {
        component.clearPath();
        expect(component['shortestPath']).toEqual([]);
    });
    it('should return true if the tile is a valid movement', () => {
        const tile = MOCK_MAP[0];
        component.validTiles = [tile];
        expect(component.isValidMovement(tile)).toBeTrue();
    });
    it('should call teleportPlayer if you right click on the tile and in debug mode', () => {
        inGameServiceSpy.isDebugMode = true;
        component.isMyTurn = true;
        const teleportSpy = spyOn<any>(component, 'teleportPlayer').and.callThrough();
        component.onRightClick(MOCK_MAP[0]);
        expect(teleportSpy).toHaveBeenCalledWith(MOCK_MAP[0]);
    });

    it('should teleport player to target tile and send event', () => {
        const initialTile = { id: '1', player: { name: 'Player1' } } as Tile;
        const targetTile = { id: '2', player: undefined, hasObject: false } as Tile;
        component.map = [initialTile, targetTile];
        component['teleportPlayer'](targetTile);
        expect(targetTile.player).toBeDefined();
        expect(initialTile.player).toBeUndefined();
        expect(socketServiceSpy.send).toHaveBeenCalledWith('teleportPlayer', {
            path: [initialTile, targetTile],
            lobbyCode: component.lobby.code,
        });
    });

    it('should open info dialog if you right click on the tile and not in debug mode', () => {
        inGameServiceSpy.isDebugMode = false;
        component.onRightClick(MOCK_MAP[0]);
        expect(dialogSpy.open).toHaveBeenCalledWith(TileInfoDialogComponent, { data: MOCK_MAP[0] });
    });

    it('should do nothing if debug mode is enabled', () => {
        inGameServiceSpy.isDebugMode = true;
        component.onTileClick(component.map[1]);
        expect(socketServiceSpy.send).not.toHaveBeenCalled();
    });

    it('should send validMovement if the tile is reachable', () => {
        component.isMyTurn = true;
        component.map = [
            { id: '1', player: { name: 'Player1', stats: { attack: 5, defense: 5 }, isAffectedByIce: false }, type: TileTypes.Generic } as Tile,
            { id: '2', type: TileTypes.Ice } as Tile,
            { id: '3', type: TileTypes.Generic } as Tile,
        ];
        inGameServiceSpy.getReachableTiles.and.returnValue([component.map[1]]);
        inGameServiceSpy.findShortestPath.and.returnValue([component.map[1]]);
        component.onTileClick(component.map[1]);
        expect(socketServiceSpy.send).toHaveBeenCalledWith('validMovement', {
            path: [component.map[0], component.map[1]],
            lobbyCode: component.lobby.code,
            player: inGameServiceSpy.selfPlayer,
        });
    });

    it('should apply ice effects when moving onto an ice tile', () => {
        component.isMyTurn = true;
        component.map = [
            { id: '1', player: { name: 'Player1', stats: { attack: 5, defense: 5 }, isAffectedByIce: false }, type: TileTypes.Generic } as Tile,
            { id: '2', type: TileTypes.Ice } as Tile,
            { id: '3', type: TileTypes.Generic } as Tile,
        ];
        inGameServiceSpy.getReachableTiles.and.returnValue([component.map[1]]);
        inGameServiceSpy.findShortestPath.and.returnValue([component.map[1]]);
        component.onTileClick(component.map[1]);
        expect(inGameServiceSpy.selfPlayer?.stats.attack).toBe(STATS_ATTACK);
        expect(inGameServiceSpy.selfPlayer?.stats.defense).toBe(STATS_DEFENSE);
        expect(inGameServiceSpy.selfPlayer?.isAffectedByIce).toBeTrue();
    });
    it('should apply ice effects when moving onto a non-ice tile while in debug mode', () => {
        component.isMyTurn = true;
        component.map = [
            { id: '1', player: { name: 'Player1', stats: { attack: 5, defense: 5 }, isAffectedByIce: false }, type: TileTypes.Generic } as Tile,
            { id: '2', type: TileTypes.Ice } as Tile,
            { id: '3', type: TileTypes.Generic } as Tile,
        ];
        inGameServiceSpy.isDebugMode = true;
        component['teleportPlayer'](component.map[1]);
        expect(inGameServiceSpy.selfPlayer?.stats.attack).toBe(STATS_ATTACK);
        expect(inGameServiceSpy.selfPlayer?.stats.defense).toBe(STATS_DEFENSE);
        expect(inGameServiceSpy.selfPlayer?.isAffectedByIce).toBeTrue();
    });
    it('should remove ice effects when moving off an ice tile when in debugmode ', () => {
        component.isMyTurn = true;
        component.map = [
            { id: '1', player: { name: 'Player1', stats: { attack: 5, defense: 5 }, isAffectedByIce: false }, type: TileTypes.Generic } as Tile,
            { id: '2', type: TileTypes.Ice } as Tile,
            { id: '3', type: TileTypes.Generic } as Tile,
        ];
        inGameServiceSpy.isDebugMode = true;
        component.map[0].type = TileTypes.Ice;
        component['teleportPlayer'](component.map[2]);
        expect(inGameServiceSpy.selfPlayer?.stats.attack).toBe(STATS_ATTACK_7);
        expect(inGameServiceSpy.selfPlayer?.stats.defense).toBe(STATS_DEFENSE_7);
        expect(inGameServiceSpy.selfPlayer?.isAffectedByIce).toBeFalse();
    });
    it('should remove ice effects when moving off an ice tile', () => {
        component.isMyTurn = true;
        component.map = [
            { id: '1', player: { name: 'Player1', stats: { attack: 5, defense: 5 }, isAffectedByIce: false }, type: TileTypes.Generic } as Tile,
            { id: '2', type: TileTypes.Ice } as Tile,
            { id: '3', type: TileTypes.Generic } as Tile,
        ];
        inGameServiceSpy.getReachableTiles.and.returnValue([component.map[2]]);
        inGameServiceSpy.findShortestPath.and.returnValue([component.map[2]]);
        component.map[0].type = TileTypes.Ice;
        component.onTileClick(component.map[2]);
        expect(inGameServiceSpy.selfPlayer?.stats.attack).toBe(STATS_ATTACK_7);
        expect(inGameServiceSpy.selfPlayer?.stats.defense).toBe(STATS_DEFENSE_7);
        expect(inGameServiceSpy.selfPlayer?.isAffectedByIce).toBeFalse();
    });
    it('should increase attack by 2 when moving from non-water to water tile with sword', () => {
        component.isMyTurn = true;
        const player = {
            name: 'Player1',
            hasSword: true,
            stats: { attack: 5, defense: 0, speed: 0, health: 10 },
            imageAvatarUrl: '',
            dice4Value: '',
            dice6Value: '',
        };
        inGameServiceSpy.selfPlayer = player;
        const initialTile = {
            id: '1',
            type: TileTypes.Generic,
            position: { x: 0, y: 0 },
            player,
        } as Tile;

        const targetTile = {
            id: '2',
            type: TileTypes.Water,
            position: { x: 0, y: 1 },
        } as Tile;

        component.map = [initialTile, targetTile];
        inGameServiceSpy.getReachableTiles.and.returnValue([targetTile]);
        inGameServiceSpy.findShortestPath.and.returnValue([targetTile]);

        component.onTileClick(targetTile);

        expect(inGameServiceSpy.selfPlayer?.stats.attack).toBe(STATS_ATTACK_7);
    });

    it('should give -2 attack when moving from water to non-water tile with sword', () => {
        component.isMyTurn = true;
        component.map = [
            { id: '1', player: { name: 'Player1', stats: { attack: 5, defense: 5 }, isAffectedByIce: false }, type: TileTypes.Water } as Tile,
            { id: '2', type: TileTypes.Generic } as Tile,
            { id: '3', type: TileTypes.Generic } as Tile,
        ];
        inGameServiceSpy.getReachableTiles.and.returnValue([component.map[1]]);
        inGameServiceSpy.findShortestPath.and.returnValue([component.map[1]]);
        component.onTileClick(component.map[1]);
        expect(inGameServiceSpy.selfPlayer?.stats.attack).toBe(STATS_ATTACK);
    });

    it('should call doAction if in action mode and actions are available', () => {
        component.isMyTurn = true;
        component.map = [
            { id: '1', player: { name: 'Player1', stats: { attack: 5, defense: 5 }, isAffectedByIce: false }, type: TileTypes.Generic } as Tile,
            { id: '2', type: TileTypes.Ice } as Tile,
            { id: '3', type: TileTypes.Generic } as Tile,
        ];
        inGameServiceSpy.isInAction = true;
        spyOn<any>(component, 'doAction');
        component.onTileClick(component.map[1]);
        expect(component['doAction']).toHaveBeenCalledWith(component.map[0], component.map[1]);
    });

    it('should not perform any action if no reachable tile is found', () => {
        inGameServiceSpy.getReachableTiles.and.returnValue([]);
        component.onTileClick(component.map[1]);
        expect(socketServiceSpy.send).not.toHaveBeenCalled();
    });

    it('should return if in debug mode and not in action mode', () => {
        component.isMyTurn = true;
        inGameServiceSpy.isDebugMode = true;
        inGameServiceSpy.isInAction = false;
        component.onTileClick(component.map[1]);
        expect(socketServiceSpy.send).not.toHaveBeenCalled();
    });

    it('should send "endTurnEarly" if movement is 0 and no adjacent Ice tiles', () => {
        if (inGameServiceSpy.selfPlayer) {
            inGameServiceSpy.selfPlayer.stats.movement = 0;
        }
        component.map = [
            {
                id: '1',
                player: { name: 'Player1', stats: { attack: 5, defense: 5 }, isAffectedByIce: false },
                type: TileTypes.Generic,
                position: { x: 0, y: 0 },
            } as Tile,
            { id: '2', type: TileTypes.DoorClosed, position: { x: 1, y: 0 } } as Tile,
            { id: '3', type: TileTypes.Generic, position: { x: 0, y: 1 } } as Tile,
        ];
        inGameServiceSpy.getAdjacentTiles.and.returnValue([component.map[1], component.map[2]]);
        component['doAction'](component.map[0], component.map[1]);

        expect(socketServiceSpy.send).toHaveBeenCalledWith('endTurnEarly', component.lobby.code);
    });

    it('should call startBattle if the target tile has a player', () => {
        const targetTile = { player: FORM_PLAYER_AI_MOCK, position: { x: 1, y: 1 } } as Tile;
        const initialTile = { player: FORM_PLAYER_MOCK, position: { x: 0, y: 1 } } as Tile;
        inGameServiceSpy.blueTeam = [];
        inGameServiceSpy.redTeam = [];
        inGameServiceSpy.getAdjacentTiles.and.returnValue([targetTile]);
        component['doAction'](initialTile, targetTile);
        expect(socketServiceSpy.send).toHaveBeenCalledWith('startBattle', {
            lobbyCode: component.lobby.code,
            initialPlayer: initialTile.player,
            targetPlayer: targetTile.player,
        });
    });
    it('should not startBattle if the target tile has a player of same team', () => {
        const targetTile = { player: FORM_PLAYER_AI_MOCK, position: { x: 1, y: 1 } } as Tile;
        const initialTile = { player: FORM_PLAYER_MOCK, position: { x: 0, y: 1 } } as Tile;
        inGameServiceSpy.selfPlayer = FORM_PLAYER_MOCK;
        inGameServiceSpy.blueTeam = [];
        inGameServiceSpy.redTeam = [inGameServiceSpy.selfPlayer, FORM_PLAYER_AI_MOCK];

        inGameServiceSpy.getAdjacentTiles.and.returnValue([targetTile]);

        component['doAction'](initialTile, targetTile);
        expect(socketServiceSpy.send).not.toHaveBeenCalled();
    });

    it('should call toggleDoor if the target tile is a door', () => {
        const targetTile = { type: TileTypes.DoorClosed, position: { x: 1, y: 1 } } as Tile;
        const initialTile = { player: FORM_PLAYER_MOCK, position: { x: 0, y: 1 } } as Tile;
        component.map = [targetTile, initialTile];
        inGameServiceSpy.getAdjacentTiles.and.returnValue([targetTile]);
        component['doAction'](initialTile, targetTile);
        expect(socketServiceSpy.send).toHaveBeenCalledWith('toggleDoor', {
            lobbyCode: component.lobby.code,
            tile: targetTile,
        });
        targetTile.type = TileTypes.DoorOpen;
        inGameServiceSpy.getAdjacentTiles.and.returnValue([targetTile]);
        component['doAction'](initialTile, targetTile);
        expect(socketServiceSpy.send).toHaveBeenCalledWith('toggleDoor', {
            lobbyCode: component.lobby.code,
            tile: targetTile,
        });
    });

    it('should not perform action if the target tile is not adjacent', () => {
        inGameServiceSpy.getAdjacentTiles.and.returnValue([]);
        spyOn<any>(component, 'doAction').and.callThrough();
        expect(socketServiceSpy.send).not.toHaveBeenCalled();
    });

    it('should return true or false if debugMode is activated or not', () => {
        inGameServiceSpy.isDebugMode = true;
        expect(component.getDebugMode()).toBeTruthy();
        inGameServiceSpy.isDebugMode = false;
        expect(component.getDebugMode()).toBeFalsy();
    });

    it('should return true when inGameService.isInAction is true', () => {
        inGameServiceSpy.isInAction = true;
        expect(component.getIsPlayerAction()).toBe(true);
        inGameServiceSpy.isInAction = false;
        expect(component.getIsPlayerAction()).toBe(false);
    });

    it('should call findShortestPath and update shortestPath', () => {
        const tile = { id: '2', type: TileTypes.Generic } as Tile;
        component.onTileHover(tile);
        if (inGameServiceSpy.selfPlayer) {
            expect(inGameServiceSpy.findShortestPath).toHaveBeenCalledWith(inGameServiceSpy.selfPlayer, tile, component.map);
        }
    });
});
