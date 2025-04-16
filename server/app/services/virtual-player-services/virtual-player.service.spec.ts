/* eslint-disable @typescript-eslint/no-explicit-any */ // Pour les methodes privées
/* eslint-disable @typescript-eslint/no-magic-numbers */ // Pour les index et tests

import { Application } from '@app/app';
import { SERVER_TICK } from '@app/constants/server';
import {
    FORM_PLAYER_AI_MOCK,
    FORM_PLAYER_AI_MOCK_2,
    FORM_PLAYER_MOCK,
    FORM_PLAYER_MOCK_2,
    FORM_PLAYER_MOCK_2_2,
} from '@common/constants/form-player-constants';
import { FLAG } from '@common/constants/items';
import { MOCK_LOBBY, MOCK_LOBBY_AI, MOCK_LOBBY_SHORTEST_PATH, MOCK_MAP } from '@common/constants/mock-constants';
import {
    GET_REACHABLE_MAP,
    GET_REACHABLE_RESULT,
    GET_SHORTEST_PATH_RESULT,
    TEST_MAP_AI_ACTION,
    TEST_MAP_AI_BLOCKED,
    TEST_MAP_CTF_AI,
    TEST_MAP_CTF_AI_HAS_FLAG,
    TEST_MAP_CTF_AI_MOVE,
    TEST_MAP_CTF_DOORCLOSED_AI,
    TEST_MAP_CTF_NO_FLAG,
    TEST_MAP_ITEM_AI,
} from '@common/constants/mock-map-constants';
import { AiType } from '@common/enums/form-player-enum';
import { GameItemTypes } from '@common/enums/game-item-types';
import { GameMode } from '@common/enums/game-mode';
import { TileTypes } from '@common/enums/tile-type';
import { FormPlayer, Stats } from '@common/interfaces/form-player';
import { Tile } from '@common/interfaces/tile';
import { Server } from 'app/server';
import { expect } from 'chai';
import sinon from 'sinon';
import { io as ioClient, Socket } from 'socket.io-client';
import Container from 'typedi';
import { VirtualPlayerService } from './virtual-player.service';

describe('Virtual players service tests', () => {
    const EMPTY: { path: Tile[]; costs: number[]; totalCost: number } = { path: [], costs: [], totalCost: Infinity };
    const MOVE_DELAY = 150;
    let clock: sinon.SinonFakeTimers;
    let service: VirtualPlayerService;
    let server: Server;
    let clientSocket: Socket;
    const urlString = 'http://localhost:3000';
    const lobbyCode = MOCK_LOBBY.code;
    let emitSpyEmitSio = sinon.spy();
    beforeEach(async () => {
        // sinon.stub(console, 'log');
        clock = sinon.useFakeTimers({
            shouldClearNativeTimers: true,
            toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout'],
        });
        const app = Container.get(Application);
        server = new Server(app);
        server.init();
        server['classicGameService'].gameLobbies[lobbyCode] = { lobby: MOCK_LOBBY } as any;
        service = new VirtualPlayerService(server['socketManager']['sio'], server['socketManager']['classicGameService'], lobbyCode);
        service['classicGameService'].battles[lobbyCode] = { timeLeft: 2 };
        service['classicGameService'].battleTimeouts[lobbyCode] = { timeout: undefined };
        clientSocket = ioClient(urlString);
        emitSpyEmitSio = sinon.spy(service['sio'], 'to');
        service['remainingMoves'] = 4;
        service['remainingActions'] = 1;
    });
    afterEach(() => {
        clock.restore();

        clientSocket.close();
        service['sio'].close();
        // eslint-disable-next-line import/no-named-as-default-member
        sinon.restore();
    });

    describe('Tile verifications', () => {
        it('should return adjacentTiles', () => {
            service.lobby.game.map = [...GET_REACHABLE_MAP];
            const tile = { type: TileTypes.Ice, position: { x: 1, y: 1 } } as Tile;
            expect(service['getAdjacentTiles'](tile).length).to.be.equal(4);
        });

        it('should return isOpponentTeam in CTF', () => {
            service['gameMode'] = GameMode.Ctf;
            service.redTeam = [FORM_PLAYER_MOCK];
            service.blueTeam = [FORM_PLAYER_AI_MOCK];
            expect(service['isOpponentTeam'](FORM_PLAYER_MOCK_2_2, FORM_PLAYER_AI_MOCK)).to.be.equal(true);
            service.redTeam = [FORM_PLAYER_MOCK_2_2, service.blueTeam.pop()];
            expect(service['isOpponentTeam'](FORM_PLAYER_MOCK_2_2, FORM_PLAYER_AI_MOCK)).to.be.equal(false);
        });
        it('should return isOpponentTeam in classic mode', () => {
            service['gameMode'] = GameMode.Classic;
            expect(service['isOpponentTeam'](FORM_PLAYER_MOCK_2_2, FORM_PLAYER_AI_MOCK)).to.be.equal(true);
        });
        it('should return the playerWithFlag', () => {
            const playerFlag = { ...FORM_PLAYER_MOCK_2_2, inventory: [FLAG] };
            service.lobby.players = [playerFlag, FORM_PLAYER_AI_MOCK];
            expect(service['playerWithFlag']()).to.be.equal(playerFlag);
        });
        it('should return if canMoveToTile', () => {
            const tileIce = { type: TileTypes.Ice, player: FORM_PLAYER_MOCK } as Tile;
            const tileDoor = { type: TileTypes.DoorClosed } as Tile;
            expect(service['canMoveToTile'](tileIce)).to.be.equal(true);
            expect(service['canMoveToTile'](tileDoor, true)).to.be.equal(true);
            expect(service['canMoveToTile'](tileDoor, false, true)).to.be.equal(false);
        });
    });

    describe('Combat', () => {
        it('should handle when AI loses combat', () => {
            sinon.stub(service as any, 'findClosestFreeTiles').returns([]);
            sinon.stub(service['classicGameService'], 'endCombat');
            const deadPlayer: FormPlayer = { ...FORM_PLAYER_AI_MOCK, stats: { health: 0 } as Stats, startPointTileId: '0;0' };
            const map = MOCK_MAP.slice();
            map[1].player = deadPlayer;
            service.inCombatPlayers = [deadPlayer, FORM_PLAYER_MOCK];
            service.lobby.players = [deadPlayer, FORM_PLAYER_MOCK];
            service.lobby.game.map = map;

            service.handleAiLostCombat();
            expect(emitSpyEmitSio.called).to.be.true;
        });
        it('should handle AI death if spawn point is taken', () => {
            sinon.stub(service as any, 'findClosestFreeTiles').returns([MOCK_MAP[2], MOCK_MAP[3]]);
            sinon.stub(service['classicGameService'], 'endCombat');
            const deadPlayer: FormPlayer = { ...FORM_PLAYER_AI_MOCK, stats: { health: 0 } as Stats, startPointTileId: '0;0' };
            const map = MOCK_MAP.slice();
            map[1].player = deadPlayer;
            map[0].player = FORM_PLAYER_MOCK;
            service.inCombatPlayers = [deadPlayer, FORM_PLAYER_MOCK];
            service.lobby.players = [deadPlayer, FORM_PLAYER_MOCK];
            service.lobby.game.map = map;

            service.handleAiLostCombat();
            expect(emitSpyEmitSio.called).to.be.true;
            expect(service.lobby.game.map[1].player).to.be.undefined;
        });

        it('should verify and send winner in ctf', () => {
            const aiMock = { ...FORM_PLAYER_AI_MOCK };
            const playerFlag = { ...FORM_PLAYER_MOCK_2_2, inventory: [FLAG] };
            service.lobby.players = [playerFlag, aiMock];
            service['gameMode'] = GameMode.Ctf;
            service.lobby.game.map = [...TEST_MAP_CTF_NO_FLAG];
            const result = service['verifyAndSendWinner'](playerFlag);
            expect(emitSpyEmitSio.called).to.be.true;
            expect(result).to.be.true;
        });

        it('should call resetAfterRollSuccess on succesfull roll', async () => {
            sinon.stub(service as any, 'resetAfterRollSuccess');
            const playersMock = [FORM_PLAYER_AI_MOCK, { ...FORM_PLAYER_AI_MOCK, name: 'nothing' }];
            service.inCombatPlayers = playersMock;
            sinon.stub(Math, 'random').returns(0);
            service.currentActivePlayer = FORM_PLAYER_AI_MOCK;
            service['classicGameService'].gameLobbies[lobbyCode].lobby.players = playersMock;
            service['tryEvade'](FORM_PLAYER_AI_MOCK);
            clock.tick(700);
            expect(emitSpyEmitSio.called).to.be.true;
        });

        it('should call not call resetAfterRollSuccess on unsuccessful roll', async () => {
            service.inCombatPlayers = [FORM_PLAYER_MOCK, FORM_PLAYER_AI_MOCK];
            sinon.stub(Math, 'random').returns(1);
            service.currentActivePlayer = FORM_PLAYER_AI_MOCK;
            service['tryEvade'](FORM_PLAYER_AI_MOCK);
            clock.tick(700);
            expect(emitSpyEmitSio.called).to.be.true;
            expect(service['classicGameService'].battles[lobbyCode].timeLeft).to.be.equal(0);
            expect(FORM_PLAYER_AI_MOCK.evadeRemaining).to.be.lessThan(2);
            expect(service.currentActivePlayer.name).to.be.equal('test');
        });

        it('should reset after roll success correctly', () => {
            service.currentActivePlayer = FORM_PLAYER_AI_MOCK;
            const spy = sinon.spy(service['classicGameService'] as any, 'endCombat');
            service.lobby.game.map = [...GET_REACHABLE_MAP];
            const tile = { type: TileTypes.Ice, position: { x: 1, y: 1 } } as Tile;
            tile.player = FORM_PLAYER_AI_MOCK;
            service['resetAfterRollSuccess'](tile);
            expect(spy.called).to.be.true;
            expect(emitSpyEmitSio.called).to.be.true;
            expect(tile.player.evadeRemaining).to.be.equal(2);
            expect(service.aiTurn).to.be.false;
            expect(service.inCombat).to.be.false;
        });

        it('should emit no winner name after roll success if not all players are ai', () => {
            service.currentActivePlayer = FORM_PLAYER_AI_MOCK;
            service.inCombatPlayers = [FORM_PLAYER_MOCK, FORM_PLAYER_AI_MOCK];
            service.lobby.game.map = [...GET_REACHABLE_MAP];
            const tile = { type: TileTypes.Ice, position: { x: 1, y: 1 } } as Tile;
            tile.player = FORM_PLAYER_AI_MOCK;
            service['resetAfterRollSuccess'](tile);
            expect(emitSpyEmitSio.called).to.be.true;
        });

        it('should call handleAiTurnInCombat in handleCombatBetweenAi', async () => {
            service.aiTurn = false;
            const playersMockAi = [FORM_PLAYER_AI_MOCK, { ...FORM_PLAYER_AI_MOCK, name: 'ai' }];
            service.lobby.players = playersMockAi;
            service.inCombatPlayers = playersMockAi;
            service.lobby.game.map = [...TEST_MAP_CTF_AI_MOVE];
            const spy = sinon.spy(service as any, 'handleAiLostCombat');
            service.inCombatPlayers[0].stats.health = -1;
            sinon.stub(service as any, 'handleAiTurnInCombat').callsFake((cb: Function) => {
                cb();
            });
            service['handleCombatBetweenAi']();
            clock.tick(SERVER_TICK);
            expect(emitSpyEmitSio.called).to.be.true;
            expect(spy.called).to.be.true;
        });
    });

    describe('Algorithms', () => {
        it('should return an array of reacheble tiles', () => {
            service.lobby.game.map = [...GET_REACHABLE_MAP];
            const result = service['getReachableTiles'](FORM_PLAYER_MOCK);
            GET_REACHABLE_RESULT.forEach((tile) => {
                expect(result).to.deep.include(tile);
            });
        });

        it('should return the shortest path and adjust its length', () => {
            const tileEnd: Tile = { type: TileTypes.Ice, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' };
            service.lobby = { ...MOCK_LOBBY_SHORTEST_PATH };
            const moves = service['findShortestPath'](FORM_PLAYER_MOCK, tileEnd);
            expect(moves.path.length).to.be.equal(GET_SHORTEST_PATH_RESULT.length + 1);
            GET_SHORTEST_PATH_RESULT.forEach((tile) => {
                expect(moves.path).to.deep.include(tile);
            });
            service['remainingMoves'] = 1;
            const adjustedPath = service['adjustPathWithRemainingMoves'](moves);
            expect(adjustedPath.length).to.be.equal(2);
            expect(service['findShortestPath']({ name: 'nothing' } as FormPlayer, tileEnd).totalCost).to.be.equal(EMPTY.totalCost);
        });

        it('should return findClosestFreeTile around a tile', () => {
            const startTile = { type: TileTypes.Ice, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' };
            service.lobby = { ...MOCK_LOBBY_SHORTEST_PATH };
            const freeTiles = service['findClosestFreeTiles'](startTile, 2);
            expect(freeTiles[0].id).to.be.equal('0;0');
            expect(freeTiles[1].id).to.be.equal('1;0');
        });

        it('should return pathToFlag if Flag is in map', () => {
            service.lobby = { ...MOCK_LOBBY_AI };
            expect(service['pathToFlag'](FORM_PLAYER_AI_MOCK).totalCost).to.not.equal(Infinity);
        });
        it('should return total cost Infinity if no flag in pathToFlag', () => {
            service.lobby.game.map = [...GET_REACHABLE_MAP];
            expect(service['pathToFlag'](FORM_PLAYER_MOCK_2_2).totalCost).to.equal(Infinity);
        });
        it('should return path to closest player', () => {
            service.lobby = { ...MOCK_LOBBY_AI };
            service.lobby.players.push(FORM_PLAYER_MOCK_2);
            expect(service['pathToClosestPlayer'](FORM_PLAYER_AI_MOCK)).to.not.equal(Infinity);
        });

        it('should return pathToClosestDoor', () => {
            service.lobby = { ...MOCK_LOBBY_AI };
            expect(service['pathToClosestDoor'](FORM_PLAYER_AI_MOCK)).to.not.equal(Infinity);
        });

        it('should go to Flag in ctf mode in pathToPriorityItem', () => {
            service['gameMode'] = GameMode.Classic;
            service.lobby.game.map = [...TEST_MAP_ITEM_AI];
            const path = service['pathToPriorityItem'](FORM_PLAYER_AI_MOCK).path;
            expect(path[path.length - 1].object.type).to.equal(GameItemTypes.Flag);
            const defAi = { ...FORM_PLAYER_AI_MOCK, type: AiType.Defensive };
            expect(service['pathToPriorityItem'](defAi).totalCost).to.not.equal(Infinity);
        });

        it('should return empty if no items', () => {
            service['gameMode'] = GameMode.Classic;
            service.lobby.game.map = [...TEST_MAP_ITEM_AI];
            sinon.stub(service as any, 'getReachableTiles').returns([]);
            expect(service['pathToPriorityItem'](FORM_PLAYER_AI_MOCK).totalCost).to.equal(Infinity);
        });
    });

    describe('Virtual player movements in pathToTake CTF Mode', () => {
        it('should go to opponent if agressive and opponent has flag', () => {
            const aiMock = { ...FORM_PLAYER_AI_MOCK };
            delete aiMock.inventory;
            const playerFlag = { ...FORM_PLAYER_MOCK_2_2, inventory: [FLAG] };
            service.lobby.players = [playerFlag, aiMock];
            service['gameMode'] = GameMode.Ctf;
            service.lobby.game.map = [...TEST_MAP_CTF_NO_FLAG];
            sinon.stub(service as any, 'playerWithFlag').returns(playerFlag);
            sinon.stub(service as any, 'isOpponentTeam').returns(true);
            const path = service['pathToTake'](aiMock);
            expect(path.length).to.be.greaterThan(0);
        });

        it('should go back to startpoint if has flag', () => {
            service['gameMode'] = GameMode.Ctf;
            service.lobby.game.map = [...TEST_MAP_CTF_AI_HAS_FLAG];
            sinon.stub(service as any, 'playerWithFlag').returns(FORM_PLAYER_AI_MOCK);
            const path = service['pathToTake'](FORM_PLAYER_AI_MOCK);
            expect(path[path.length - 1].id).to.be.equal(FORM_PLAYER_AI_MOCK.startPointTileId);
        });

        it('should go to flag if is on map', () => {
            service['gameMode'] = GameMode.Ctf;
            service.lobby.game.map = [...TEST_MAP_CTF_AI];
            sinon.stub(service as any, 'playerWithFlag').returns(undefined);
            sinon.stub(service as any, 'isOpponentTeam').returns(false);
            const path = service['pathToTake'](FORM_PLAYER_AI_MOCK);
            expect(path[path.length - 1].object.type).to.be.equal(GameItemTypes.Flag);
        });

        it('should go to item if aggressive', () => {
            service['gameMode'] = GameMode.Ctf;
            service.lobby.game.map = [...TEST_MAP_CTF_AI];
            sinon.stub(service as any, 'playerWithFlag').returns(undefined);
            sinon.stub(service as any, 'isOpponentTeam').returns(false);
            const path = service['pathToTake'](FORM_PLAYER_AI_MOCK);
            expect(path[path.length - 1].object.type).to.be.equal(GameItemTypes.Flag);
        });

        it('should go to Door if no path to item, flag and opponent', () => {
            service['gameMode'] = GameMode.Ctf;
            service.lobby.game.map = [...TEST_MAP_CTF_DOORCLOSED_AI];
            sinon.stub(service as any, 'playerWithFlag').returns(undefined);
            sinon.stub(service as any, 'isOpponentTeam').returns(false);
            sinon.stub(service as any, 'pathToFlag').returns(EMPTY);
            const spy = sinon.spy(service as any, 'pathToClosestDoor');
            const path = service['pathToTake'](FORM_PLAYER_AI_MOCK);
            expect(spy.called).to.be.true;
            expect(path[path.length - 1].id).to.be.equal('0;1');
        });

        it('should go return empty array if no path', () => {
            service['gameMode'] = GameMode.Ctf;
            service.lobby.game.map = [...TEST_MAP_CTF_DOORCLOSED_AI];
            sinon.stub(service as any, 'playerWithFlag').returns(undefined);
            sinon.stub(service as any, 'isOpponentTeam').returns(false);
            sinon.stub(service as any, 'pathToFlag').returns(EMPTY);
            sinon.stub(service as any, 'pathToClosestDoor').returns(EMPTY);
            sinon.stub(service as any, 'pathToPriorityItem').returns(EMPTY);
            const path = service['pathToTake'](FORM_PLAYER_AI_MOCK);
            expect(path.length).to.be.equal(0);
        });

        it('should go return empty array if path length is 1', () => {
            service['gameMode'] = GameMode.Ctf;
            service.lobby.game.map = [...TEST_MAP_CTF_AI_HAS_FLAG];
            sinon.stub(service as any, 'playerWithFlag').returns(FORM_PLAYER_AI_MOCK);
            sinon.stub(service as any, 'adjustPathWithRemainingMoves').returns([{} as Tile]);
            const path = service['pathToTake'](FORM_PLAYER_AI_MOCK);
            expect(path.length).to.be.equal(0);
        });

        it('should remove ice effect', () => {
            const tileIce = { type: TileTypes.Ice } as Tile;
            const tileGeneric = { type: TileTypes.Generic } as Tile;
            service['gameMode'] = GameMode.Ctf;
            service.lobby.game.map = [...TEST_MAP_CTF_AI_HAS_FLAG];
            sinon.stub(service as any, 'playerWithFlag').returns(FORM_PLAYER_AI_MOCK);
            sinon.stub(service as any, 'adjustPathWithRemainingMoves').returns([tileIce, tileGeneric]);
            const path = service['pathToTake'](FORM_PLAYER_AI_MOCK);
            expect(path.length).to.be.equal(2);
        });
    });
    describe('Virtual player movements in pathToTake Classic Mode', () => {
        it('should go to opponent if agressive', () => {
            service['gameMode'] = GameMode.Classic;
            service.lobby.game.map = [...TEST_MAP_CTF_NO_FLAG];
            const spy = sinon.spy(service as any, 'pathToClosestPlayer');
            service['pathToTake'](FORM_PLAYER_AI_MOCK);
            expect(spy.called).to.be.true;
        });
        it('should go to item if agressive and no opponent', () => {
            service['gameMode'] = GameMode.Classic;
            service.lobby.game.map = [...TEST_MAP_CTF_NO_FLAG];
            sinon.stub(service as any, 'pathToClosestPlayer').returns(EMPTY);
            const spy = sinon.spy(service as any, 'pathToPriorityItem');
            service['pathToTake'](FORM_PLAYER_AI_MOCK);
            expect(spy.called).to.be.true;
        });
        it('should go to door if no item and no opponent', () => {
            service['gameMode'] = GameMode.Classic;
            service.lobby.game.map = [...TEST_MAP_CTF_NO_FLAG];
            sinon.stub(service as any, 'pathToClosestPlayer').returns(EMPTY);
            sinon.stub(service as any, 'pathToPriorityItem').returns(EMPTY);
            const spy = sinon.spy(service as any, 'pathToClosestDoor');
            service['pathToTake'](FORM_PLAYER_AI_MOCK);
            expect(spy.called).to.be.true;
        });
    });

    describe('Virtual player actions', () => {
        it('should initiateCombat in classic mode', () => {
            const spy = sinon.spy(service as any, 'initiateCombat');
            service['action']({ name: 'nothing' } as FormPlayer);
            expect(spy.called).to.be.false;
            service['gameMode'] = GameMode.Classic;
            service.lobby.game.map = [...TEST_MAP_AI_ACTION];
            service['action'](FORM_PLAYER_AI_MOCK);
            expect(spy.called).to.be.true;
        });

        it('should open door if no adjacent opponent', () => {
            let spy = sinon.spy(service as any, 'initiateCombat');
            service['gameMode'] = GameMode.Classic;
            service.lobby.game.map = [...TEST_MAP_AI_ACTION];
            sinon.stub(service as any, 'isOpponentTeam').returns(false);
            service['action']({ name: 'nothing' } as FormPlayer);
            sinon.restore();
            spy = sinon.spy(service as any, 'initiateCombat');
            expect(spy.called).to.be.false;
            service['action'](FORM_PLAYER_AI_MOCK);
            expect(spy.called).to.be.true;
        });

        it('should attack opponent with flag in CTF mode', () => {
            const spy = sinon.spy(service as any, 'initiateCombat');
            const playerFlag = { ...FORM_PLAYER_MOCK_2_2, inventory: [FLAG] };
            service.lobby.players = [playerFlag, FORM_PLAYER_AI_MOCK];
            service['gameMode'] = GameMode.Ctf;
            service.lobby.game.map = [...TEST_MAP_AI_ACTION];
            sinon.stub(service as any, 'isOpponentTeam').returns(true);
            service['action'](FORM_PLAYER_AI_MOCK);
            expect(spy.called).to.be.true;
        });

        it('should not attack opponent if AI has flag and path is not blocked in CTF mode', () => {
            const spy = sinon.spy(service as any, 'initiateCombat');
            service.lobby.players = [FORM_PLAYER_MOCK_2_2, FORM_PLAYER_AI_MOCK];
            service['gameMode'] = GameMode.Ctf;
            service.lobby.game.map = [...TEST_MAP_AI_ACTION];
            sinon.stub(service as any, 'playerWithFlag').returns(FORM_PLAYER_AI_MOCK);
            sinon.stub(service as any, 'isOpponentTeam').returns(true);
            sinon.stub(service as any, 'findShortestPath').returns(EMPTY);
            service['action'](FORM_PLAYER_AI_MOCK);
            expect(spy.called).to.be.false;
        });

        it('should attack opponent if AI has flag and path is blocked in CTF mode', () => {
            const spy = sinon.spy(service as any, 'initiateCombat');
            service.lobby.players = [FORM_PLAYER_MOCK_2_2, FORM_PLAYER_AI_MOCK];
            service['gameMode'] = GameMode.Ctf;
            service.lobby.game.map = [...TEST_MAP_AI_BLOCKED];
            sinon.stub(service as any, 'playerWithFlag').returns(FORM_PLAYER_AI_MOCK);
            sinon.stub(service as any, 'isOpponentTeam').returns(true);
            service['action'](FORM_PLAYER_AI_MOCK);
            expect(spy.called).to.be.true;
        });
    });

    describe('Attack', () => {
        it('should reduce enemy attack by 2 if on ice', () => {
            const spy = sinon.spy(service as any, 'rollDicesResult');
            const attacker = JSON.parse(JSON.stringify(FORM_PLAYER_AI_MOCK));
            const defender = JSON.parse(JSON.stringify(FORM_PLAYER_MOCK));
            service['inCombatPlayers'] = [attacker, defender];
            service['currentActivePlayer'] = attacker;
            service['lobby'].game.map[0] = { type: TileTypes.Ice, player: defender } as Tile;
            service['attack']();
            expect(defender.stats.attack).to.be.equal(2);
            expect(defender.stats.defense).to.be.equal(2);
            expect(spy.called).to.be.true;
        });

        it('should perform attack and emit correct socket events', () => {
            sinon.stub(service as any, 'rollDicesResult').returns(1);
            const attacker = JSON.parse(JSON.stringify(FORM_PLAYER_AI_MOCK));
            const defender = JSON.parse(JSON.stringify(FORM_PLAYER_MOCK));
            service['inCombatPlayers'] = [attacker, defender];
            service['currentActivePlayer'] = attacker;
            service['lobby'].game.map[0] = { type: TileTypes.Generic, player: defender } as Tile;
            service['attack']();
            expect(defender.stats.attack).to.be.equal(4);
            expect(defender.stats.defense).to.be.equal(4);
            expect(emitSpyEmitSio.called).to.be.true;
        });

        it('should perform attack if ai is attacking ai', () => {
            const spy = sinon.spy(service as any, 'rollDicesResult');
            const attacker = { ...FORM_PLAYER_AI_MOCK };
            const defender = { ...FORM_PLAYER_AI_MOCK_2 };
            service['currentActivePlayer'] = attacker;
            service['inCombatPlayers'] = [attacker, defender];
            service['lobby'].game.map[0] = { type: TileTypes.Generic, player: defender } as Tile;
            service['attack']();
            expect(spy.called).to.be.true;
        });
    });

    describe('sendValidMovements', () => {
        it('should emit sendValidMovements to lobby', async () => {
            const path = [
                { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0', player: FORM_PLAYER_AI_MOCK },
                { type: TileTypes.Generic, position: { x: 1, y: 0 }, hasObject: true, image: '', id: '1;0', object: FLAG },
            ];
            service.lobby.players = [FORM_PLAYER_AI_MOCK];
            service.lobby.game.map = [...TEST_MAP_CTF_AI_MOVE];
            const promise = service['sendValidMovements'](path);
            clock.tick(MOVE_DELAY * 4);
            await promise;
            expect(emitSpyEmitSio.called).to.be.true;
        });

        it('should not emit in sendValidMovements if no path', async () => {
            const promise = service['sendValidMovements']([]);
            clock.tick(MOVE_DELAY);
            await promise;
            expect(emitSpyEmitSio.called).to.be.false;
        });
    });

    it('should initiate combat when ai vs ai', () => {
        sinon.stub(service['classicGameService'] as any, 'startBattle').returns([FORM_PLAYER_AI_MOCK, FORM_PLAYER_AI_MOCK_2]);
        const spy = sinon.spy(service as any, 'handleCombatBetweenAi');
        const MOCKTILE = { player: FORM_PLAYER_AI_MOCK_2 } as Tile;
        service['classicGameService'].gameLobbies[lobbyCode].lobby.players = [FORM_PLAYER_AI_MOCK, FORM_PLAYER_AI_MOCK_2];
        service['initiateCombat'](FORM_PLAYER_AI_MOCK, MOCKTILE, FORM_PLAYER_AI_MOCK_2);
        expect(emitSpyEmitSio.called).to.be.true;
        expect(spy.called).to.be.true;
    });

    it('should reset timer when switch ai turn with player', async () => {
        service.inCombatPlayers = [FORM_PLAYER_AI_MOCK];
        service.currentActivePlayer = FORM_PLAYER_AI_MOCK;
        service['classicGameService'].battles[lobbyCode].timeLeft = -1;
        service['classicGameService'].battleTimeouts[lobbyCode] = { timeout: undefined };

        service['handleAiInitiateCombatWithPlayer']();

        clock.tick(SERVER_TICK * 2);
        expect(emitSpyEmitSio.called).to.be.true;
    });
    it('should simulate turn', async () => {
        sinon.stub(service as any, 'pathToTake').returns([{} as Tile, {} as Tile]);
        sinon.stub(service as any, 'verifyAndSendWinner').returns(true);
        sinon.stub(service as any, 'sendValidMovements').resolves();
        service['remainingActions'] = 4;
        service.simulateTurn(FORM_PLAYER_AI_MOCK);
        clock.tick(8200);
    });
    it('should handle AI turn defensive combat', () => {
        service.currentActivePlayer = { ...FORM_PLAYER_AI_MOCK, type: AiType.Defensive };
        service.currentActivePlayer.stats.health = 2;
        service.currentActivePlayer.stats.maxHealth = 4;
        service.currentActivePlayer.evadeRemaining = 2;
        sinon.stub(service as any, 'attack');
        sinon.stub(service as any, 'tryEvade');
        service['handleAiTurnInCombat'](() => {});
        clock.tick(2200);
    });
    it('should handle AI turn defensive combat when bot has no evade attempts left', () => {
        service.currentActivePlayer = { ...FORM_PLAYER_AI_MOCK, type: AiType.Defensive };
        service.currentActivePlayer.stats.health = 2;
        service.currentActivePlayer.stats.maxHealth = 4;
        service.currentActivePlayer.evadeRemaining = 0;
        sinon.stub(service as any, 'attack');
        sinon.stub(service as any, 'tryEvade');
        service['handleAiTurnInCombat'](() => {});
        clock.tick(2200);
    });
});
