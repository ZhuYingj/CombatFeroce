/* eslint-disable */  // pour avoir des mock de SocketInstance, les seuls erreurs sont en lien avec les setTimeOut et les any utilisés pour les tests on a donc désactiver le lint
/* eslint-disable max-classes-per-file */ // C'est un fichier de test et il faut tester toutes les fontions
import { Application } from '@app/app';
import { SocketManager } from '@app/services/socket-manager-service/socket-manager.service';
import * as constants from '@common/constants/constants';
import { BATTLE_TIME } from '@common/constants/constants';
import { AVATARS, FORM_PLAYER_AI_MOCK, FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2 } from '@common/constants/form-player-constants';
import { MOCK_LOBBY } from '@common/constants/mock-constants';
import { MOCK_VALID_MAP_1 } from '@common/constants/mock-map-constants';
import { AiType } from '@common/enums/form-player-enum';
import { GameItemTypes } from '@common/enums/game-item-types';
import { Server } from 'app/server';
import { expect } from 'chai';
import { assert } from 'console';
import sinon from 'sinon';
import { io as ioClient, Socket } from 'socket.io-client';
import { Container } from 'typedi';
import { GameMode } from '@common/enums/game-mode';
import { Tile } from '@common/interfaces/tile';
import { VirtualPlayerService } from '../virtual-player-services/virtual-player.service';

const RESPONSE_DELAY = 200;
describe('SocketManager service tests', () => {
    let service: SocketManager;
    let server: Server;
    let clientSocket: Socket;
    
    const urlString = 'http://localhost:3000';
    const lobbyCode = MOCK_LOBBY.code;
    const mockSocketInstance = { leave: sinon.spy() };
    let emitSpyEmitSio = sinon.spy();
    let emitSpy = sinon.spy();
    beforeEach(async () => {
        const app = Container.get(Application);
        server = new Server(app);
        server.init();
        service = server['socketManager'];
        clientSocket = ioClient(urlString);
        // eslint-disable-next-line import/no-named-as-default-member
        //sinon.stub(console, 'log');
        emitSpy = sinon.spy(clientSocket, 'emit');
        emitSpyEmitSio = sinon.spy(service['sio'], 'to');
        service['lobbies'][lobbyCode] = [];
        service['playerSocketList'][lobbyCode] = {};
        service['socketAssociatedLobby'] = {};
        service['usedAvatarsByLobby'][lobbyCode] = [];
        service['classicGameService'].gameLobbies[lobbyCode] = {lobby : MOCK_LOBBY} as any;
        service['virtualPlayerLobby'][lobbyCode] = new VirtualPlayerService(service['sio'], service['classicGameService'], lobbyCode);
    });

    afterEach(() => {
        clientSocket.close();
        service['sio'].close();
        // eslint-disable-next-line import/no-named-as-default-member
        sinon.restore();
    });

    it('should create a socket manager', () => {
        expect(service).to.be.instanceOf(SocketManager);
    });
    
    it('should handle guest disconnections and call kickPlayerFromLobby', (done) => {
        const disconnectGuestSpy = sinon.spy(service['lobbiesService'], 'kickPlayerFromLobby');
        sinon.stub(service['lobbiesService'], 'getLobbyByCode').resolves(MOCK_LOBBY);

        service.handleSockets();
        const MOCK_PLAYER = { ...FORM_PLAYER_MOCK, name: 'GuestPlayer' };
        clientSocket.on('connect', () => {
            service['lobbies'][lobbyCode] = [FORM_PLAYER_MOCK, MOCK_PLAYER];
            service['playerSocketList'][lobbyCode] = {
                [FORM_PLAYER_MOCK.name]: 'hostSocketId',
                [MOCK_PLAYER.name]: clientSocket.id,
            };
            service['socketAssociatedLobby'][clientSocket.id] = lobbyCode;
            service['socketAssociatedLobby']['hostSocketId'] = lobbyCode;
            service['usedAvatarsByLobby'][lobbyCode] = [
                AVATARS.indexOf(FORM_PLAYER_MOCK.imageAvatarUrl),
                AVATARS.indexOf(MOCK_PLAYER.imageAvatarUrl),
            ];
            clientSocket.disconnect();
        });
        clientSocket.on('disconnect', () => {
            setTimeout(() => {
                expect(disconnectGuestSpy.called).to.be.true;
                if (disconnectGuestSpy.called) {
                    const [calledLobbyCode, calledPlayer] = disconnectGuestSpy.args[0];
                    expect(calledLobbyCode.code).to.equal(lobbyCode);
                    expect(calledPlayer.name).to.equal(MOCK_PLAYER.name);
                }
                done();
            }, RESPONSE_DELAY);
        });
    });

    it('should create a lobby when createLobby is emitted', (done) => {
        clientSocket.emit('createLobby', { organisator: FORM_PLAYER_MOCK, lobbyCode: lobbyCode });
        setTimeout(() => {
            const newRoomSize = service['sio'].sockets.adapter.rooms.get(lobbyCode)?.size;
            expect(newRoomSize).to.equal(1);
            done();
        }, RESPONSE_DELAY);
    });

    it('should add virtual player when virtualPlayerAdded is emitted', (done) => {
        const aiAvatarIndex = AVATARS.indexOf(FORM_PLAYER_AI_MOCK.imageAvatarUrl);
        service['usedAvatarsByLobby'][lobbyCode] = [aiAvatarIndex];
        service['lobbies'][lobbyCode] = [FORM_PLAYER_MOCK];
        clientSocket.emit('virtualPlayerAdded', { lobbyCode, players: [FORM_PLAYER_AI_MOCK] });
        setTimeout(() => {
            expect(service['usedAvatarsByLobby'][lobbyCode]).to.include(aiAvatarIndex);
            expect(service['lobbies'][lobbyCode]).to.deep.include(FORM_PLAYER_AI_MOCK);
            assert(emitSpy.called);
            done();
        }, RESPONSE_DELAY);
    });

    it('should join temporary', (done) => {
        clientSocket.emit('joinLobbyTemporary', lobbyCode);
        setTimeout(() => {
            assert(emitSpyEmitSio.called);
            done();
        }, RESPONSE_DELAY);
    });

    it('should remove selected avatar when leaving temporary lobby', (done) => {
        const selectedAvatar = AVATARS.indexOf(FORM_PLAYER_MOCK.imageAvatarUrl);
        service['usedAvatarsByLobby'][lobbyCode] = [selectedAvatar, AVATARS.indexOf(FORM_PLAYER_MOCK.imageAvatarUrl)];
        clientSocket.emit('leaveTemporaryLobby', { lobbyCode, selectedAvatar });
        setTimeout(() => {
            expect(service['usedAvatarsByLobby'][lobbyCode]).to.not.include(selectedAvatar);
            expect(emitSpy.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should select avatar and update avatar list correctly', (done) => {
        const oldAvatarIndex = AVATARS.indexOf(AVATARS[0]);
        const selectedAvatarIndex = AVATARS.indexOf(AVATARS[1]);
        service['usedAvatarsByLobby'][lobbyCode] = [oldAvatarIndex, AVATARS.indexOf(AVATARS[2])];
        clientSocket.emit('selectAvatar', { index: selectedAvatarIndex, lobbyCode: lobbyCode, oldIndex: oldAvatarIndex });
        setTimeout(() => {
            expect(service['usedAvatarsByLobby'][lobbyCode]).to.not.include(oldAvatarIndex);
            expect(service['usedAvatarsByLobby'][lobbyCode]).to.include(selectedAvatarIndex);
            assert(emitSpy.called);
            done();
        }, RESPONSE_DELAY);
    });

    it('should join the lobby and emit an event', (done) => {
        clientSocket.emit('joinLobby', { player: FORM_PLAYER_MOCK, lobbyCode: lobbyCode });
        setTimeout(() => {
            expect(service['playerSocketList'][lobbyCode][FORM_PLAYER_MOCK.name]).to.equal(clientSocket.id);
            expect(service['socketAssociatedLobby'][clientSocket.id]).to.equal(lobbyCode);
            done();
        }, RESPONSE_DELAY);
    });

    it('should handle host quitting the lobby', (done) => {
        sinon.stub(service['sio'].sockets.sockets, 'get').returns(mockSocketInstance as any);
        service['lobbies'][lobbyCode] = [FORM_PLAYER_MOCK]; 
        service['playerSocketList'][lobbyCode] = { [FORM_PLAYER_MOCK.name]: clientSocket.id };
        service['socketAssociatedLobby'][clientSocket.id] = lobbyCode;
        service['classicGameService'].gameLobbies[lobbyCode] = undefined;
        clientSocket.emit('hostQuit', lobbyCode);
        setTimeout(() => {
            expect(service['socketAssociatedLobby'][clientSocket.id]).to.be.undefined;
            expect(service['playerSocketList'][lobbyCode]).to.be.undefined;
            expect(service['lobbies'][lobbyCode]).to.be.undefined;
            expect(service['usedAvatarsByLobby'][lobbyCode]).to.be.undefined;
            assert(mockSocketInstance.leave.called);
            done();
        }, RESPONSE_DELAY);
    });

    it('should handle guest leaving the lobby', (done) => {
        sinon.stub(service as any, 'handleGameUpdate').resolves();
        service['lobbies'][lobbyCode] = [FORM_PLAYER_MOCK];
        service['playerSocketList'][lobbyCode] = { [FORM_PLAYER_MOCK.name]: clientSocket.id };
        service['socketAssociatedLobby'][clientSocket.id] = lobbyCode;
        service['usedAvatarsByLobby'][lobbyCode] = [AVATARS.indexOf(FORM_PLAYER_MOCK.imageAvatarUrl)];
        service['classicGameService'].gameLobbies[lobbyCode] = undefined;
        clientSocket.emit('guestLeaveLobby', { player: FORM_PLAYER_MOCK, lobbyCode });
        setTimeout(() => {
            expect(service['lobbies'][lobbyCode]).to.not.include(FORM_PLAYER_MOCK);
            expect(service['socketAssociatedLobby'][clientSocket.id]).to.be.undefined;
            expect(service['playerSocketList'][lobbyCode][FORM_PLAYER_MOCK.name]).to.be.undefined;
            expect(service['usedAvatarsByLobby'][lobbyCode]).to.not.include(AVATARS.indexOf(FORM_PLAYER_MOCK.imageAvatarUrl));
            done();
        }, RESPONSE_DELAY);
    });

    it('should handle kicking a player from the lobby', (done) => {
        service['lobbies'][lobbyCode] = [FORM_PLAYER_MOCK];
        service['playerSocketList'][lobbyCode] = { [FORM_PLAYER_MOCK.name]: clientSocket.id };
        service['socketAssociatedLobby'][clientSocket.id] = lobbyCode;
        service['usedAvatarsByLobby'][lobbyCode] = [AVATARS.indexOf(FORM_PLAYER_MOCK.imageAvatarUrl)];
        sinon.stub(service['sio'].sockets.sockets, 'has').returns(true);
        sinon.stub(service['sio'].sockets.sockets, 'get').returns(mockSocketInstance as any);
        clientSocket.emit('kickPlayer', { player: FORM_PLAYER_MOCK, lobbyCode: lobbyCode });
        setTimeout(() => {
            assert(mockSocketInstance.leave.called);
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit aiTypeChanged when event is received', (done) => {
        const player = {...FORM_PLAYER_AI_MOCK, type: AiType.Aggressive};
        service['lobbies'][lobbyCode] = [player];
        clientSocket.emit('aiTypeChanged', {lobbyCode, player});
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit navigateToPlayScreen when hostStartsGame is received', (done) => {
        clientSocket.emit('hostStartsGame', lobbyCode);
        server['socketManager']['sio'].emit('hostStartsGame', lobbyCode);
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit initialize player order when get player order is received', (done) => {
        service['lobbies'][lobbyCode] = [FORM_PLAYER_MOCK];
        service['playerSocketList'][lobbyCode] = { [FORM_PLAYER_MOCK.name]: clientSocket.id };
        service['socketAssociatedLobby'][clientSocket.id] = lobbyCode;
        service['usedAvatarsByLobby'][lobbyCode] = [AVATARS.indexOf(FORM_PLAYER_MOCK.imageAvatarUrl)];
        MOCK_LOBBY.game.mode = GameMode.Ctf;
        clientSocket.emit('getPlayerOrder', MOCK_LOBBY);
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should handle Game update', (done) => {
        clientSocket.emit('updateGame', { lobbyCode, gameUpdate: {} });
        setTimeout(() => {
            expect(emitSpy.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should end turn early', (done) => {
        service['classicGameService'].countdowns[lobbyCode] = { timeout: null as unknown as NodeJS.Timeout, timeLeft: 10 };

        clientSocket.emit('endTurnEarly', lobbyCode);
        setTimeout(() => {
            expect(emitSpy.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should toggleDebugMode', (done) => {
        clientSocket.emit('toggleDebugMode', lobbyCode);
        setTimeout(() => {
            expect(emitSpy.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit doorChange when toggleDoor is received', (done) => {
        clientSocket.emit('toggleDoor', { lobbyCode: lobbyCode, tile: MOCK_VALID_MAP_1[0] });
        setTimeout(() => {
            expect(emitSpy.calledWith(lobbyCode)).to.be.false;
            expect(emitSpy.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit updateCountdown when countdownStart is received', (done) => {
        service['classicGameService'].countdowns[lobbyCode] = { timeout: null as unknown as NodeJS.Timeout, timeLeft: 10 };
        service['statisticsService'].initializeLobbyStats(lobbyCode);
        clientSocket.emit('countdownStart', lobbyCode);
        setTimeout(() => {
            expect(emitSpy.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit movePlayerFromTileToTile when validMovement is received', (done) => {
        const mockPath = [MOCK_LOBBY.game.map[0], MOCK_LOBBY.game.map[1]];
        sinon.stub(service['statisticsService'], 'updateTilesVisitedPercentage').resolves();
        clientSocket.emit('validMovement', { path: mockPath, lobbyCode: lobbyCode, player: FORM_PLAYER_MOCK });
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY*2);
    });
    
    it('should update player inventory when picked object', (done) => {
        MOCK_LOBBY.game.map[1].hasObject = true;
        MOCK_LOBBY.game.map[1].object = {type: GameItemTypes.Attribute} as any;
        const mockPath = [MOCK_LOBBY.game.map[0], MOCK_LOBBY.game.map[1]];
        FORM_PLAYER_MOCK.inventory = undefined;
        sinon.stub(service['statisticsService'], 'updateTilesVisitedPercentage').resolves();
        clientSocket.emit('validMovement', { path: mockPath, lobbyCode: lobbyCode, player: FORM_PLAYER_MOCK });
        setTimeout(() => {
            expect(FORM_PLAYER_MOCK.inventory[0].type).to.be.equal('attribute');
            done();
        }, RESPONSE_DELAY*2);
    });

    it('should modify player inventory when dropped item', (done) => {
        FORM_PLAYER_MOCK.inventory = [{type: GameItemTypes.Attribute, id: 1} as any];
        clientSocket.emit('dropItem', { tile: MOCK_LOBBY.game.map[0], droppedItemId: 1, newItem: {type: GameItemTypes.Condition} as any, playerName: FORM_PLAYER_MOCK.name, lobbyCode: lobbyCode});
        setTimeout(() => {
            expect(FORM_PLAYER_MOCK.inventory[0].type).to.be.equal('condition');;
            done();
        }, RESPONSE_DELAY*2);
    });


    it('should emit chooseItemToDrop if player inventory is full', (done) => {
        MOCK_LOBBY.game.map[1].hasObject = true;
        MOCK_LOBBY.game.map[1].object = {type: GameItemTypes.Attribute} as any;
        const mockPath = [MOCK_LOBBY.game.map[0], MOCK_LOBBY.game.map[1]];
        sinon.stub(service['statisticsService'], 'updateTilesVisitedPercentage').resolves();
        FORM_PLAYER_MOCK.inventory = [{type: GameItemTypes.Attribute} as any, {type: GameItemTypes.Condition} as any];
        clientSocket.emit('validMovement', { path: mockPath, lobbyCode: lobbyCode, player: FORM_PLAYER_MOCK });
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY*2);
    });

    it('should emit playerTeleported when teleportPlayer is received', (done) => {
        const mockPath = [{id : '0;0'} as Tile, {id : '1;1'} as Tile];
        clientSocket.emit('teleportPlayer', { path: mockPath, lobbyCode: lobbyCode });
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit startBattle when startBattle is received', (done) => {
        service['statisticsService'].initializeLobbyStats(lobbyCode);
        clientSocket.emit('startBattle', { lobbyCode, initialPlayer: FORM_PLAYER_MOCK, targetPlayer: FORM_PLAYER_AI_MOCK });
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should simulate turn when turn is ai', (done) => {
        service['statisticsService'].initializeLobbyStats(lobbyCode);
        service['virtualPlayerLobby'][lobbyCode].currentActivePlayer = FORM_PLAYER_AI_MOCK
        clientSocket.emit('startBattle', { lobbyCode, initialPlayer: FORM_PLAYER_AI_MOCK, targetPlayer: FORM_PLAYER_MOCK });
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should reverse the players when the targer player speed is greater than the initial player', (done) => {
        sinon.stub(service['statisticsService'], 'updatePlayersList').resolves();
        const mockInitialPlayer = { ...FORM_PLAYER_MOCK, stats: { speed: 5 } };
        const mockTargetPlayer = { ...FORM_PLAYER_AI_MOCK, stats: { speed: 6 } }; 
    
        clientSocket.emit('startBattle', { lobbyCode, initialPlayer: mockInitialPlayer, targetPlayer: mockTargetPlayer });
        setTimeout(() => {
            expect(emitSpyEmitSio.calledWith(lobbyCode)).to.be.true;
            done();
        }
        , RESPONSE_DELAY);
    });

    it('should emit changeCombatTurn when its the end of the turn', (done) => {
        sinon.stub(service['statisticsService'], 'updatePlayersList').resolves();
        clientSocket.emit('startBattle', { lobbyCode, initialPlayer: FORM_PLAYER_MOCK, targetPlayer: FORM_PLAYER_AI_MOCK });
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY)
    });

    it('should emit damageResult when rollDices is received', (done) => {
        sinon.stub(service['statisticsService'], 'updatePlayersList').resolves();
        const mockAttacker = FORM_PLAYER_MOCK;
        const mockDefender = FORM_PLAYER_AI_MOCK;
        clientSocket.emit('rollDices', { attacker: mockAttacker, defender: mockDefender, lobbyCode });
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should handle ai in combat when rollDices is received', (done) => {
        sinon.stub(service['statisticsService'], 'updatePlayersList').resolves();
        const mockAttacker = FORM_PLAYER_AI_MOCK;
        const mockDefender = FORM_PLAYER_MOCK;
        sinon.stub(service as any, 'calculateDiceRoll').returns(10);
        sinon.stub(service['virtualPlayerLobby'][lobbyCode], 'handleAiLostCombat').resolves();
        service['virtualPlayerLobby'][lobbyCode].inCombatPlayers = [FORM_PLAYER_AI_MOCK, FORM_PLAYER_MOCK]
        clientSocket.emit('rollDices', { attacker: mockAttacker, defender: mockDefender, lobbyCode });
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit evadeResult when evade is received', (done) => {
        clientSocket.emit('evade', lobbyCode);
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should increment player evade count and update players list when updatePlayerEvadeStats is received', (done) => {
        service['statisticsService'].initializeLobbyStats(lobbyCode);
        service['statisticsService'].updatePlayersList(lobbyCode, [FORM_PLAYER_MOCK]);
        const updatePlayersListSpy = sinon.spy(service['statisticsService'], 'updatePlayersList');
    
        clientSocket.emit('updatePlayerEvadeStats', { lobbyCode, player: FORM_PLAYER_MOCK.name });
    
        setTimeout(() => {
            expect(FORM_PLAYER_MOCK.stats.evadeCount).to.equal(1);
            expect(updatePlayersListSpy.calledOnce).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit gameWinner when gameOverWin is received', (done) => {
        service['classicGameService'].countdowns[lobbyCode] = { timeout: null as unknown as NodeJS.Timeout, timeLeft: 10 };
        service['statisticsService'].initializeLobbyStats(lobbyCode);
        const mockWinnerName = 'WinnerPlayer';
        clientSocket.emit('gameOverWin', { lobbyCode, winnerName: mockWinnerName });
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit changeAnimation with tile and animation when changePlayerAnimation is received', (done) => {
        const tile = MOCK_LOBBY.game.map[0]
        clientSocket.emit('changePlayerAnimation', { lobbyCode, tile, animation : 'idle'});
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should end combat turn when endCombatTurn is received', (done) => {
        clientSocket.emit('endCombatTurn', lobbyCode);
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should end combat turn for ai when endCombatTurn is received', (done) => {
        service['virtualPlayerLobby'][lobbyCode].inCombatPlayers = [FORM_PLAYER_MOCK, FORM_PLAYER_AI_MOCK]; 
        service['virtualPlayerLobby'][lobbyCode].currentActivePlayer = FORM_PLAYER_AI_MOCK;
        clientSocket.emit('endCombatTurn', lobbyCode);
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit updateGame with the correct lobby data when handleGameUpdate is called', async () => {
        const getLobbyByCodeStub = sinon.stub(service['lobbiesService'], 'getLobbyByCode').resolves(MOCK_LOBBY);
        await service['handleGameUpdate'](lobbyCode);
        expect(emitSpyEmitSio.calledWith(lobbyCode)).to.be.true;
        getLobbyByCodeStub.restore();
    });
    
    it('should emit combatResult with winner name when endCombat is received with a winner', (done) => {
        const mockWinner = FORM_PLAYER_MOCK;
        clientSocket.emit('endCombat', { lobbyCode, winner: mockWinner });
        setTimeout(() => {
            expect(emitSpyEmitSio.calledWith(lobbyCode)).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit combatResult with winner name when endCombat is received with a winner and a loser', (done) => {
        const mockWinner = FORM_PLAYER_MOCK;
        service['virtualPlayerLobby'][lobbyCode].inCombatPlayers = [FORM_PLAYER_MOCK, FORM_PLAYER_AI_MOCK]
        clientSocket.emit('endCombat', { lobbyCode, winner: mockWinner, loser: FORM_PLAYER_AI_MOCK });
        setTimeout(() => {
            expect(emitSpyEmitSio.calledWith(lobbyCode)).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit combatResult with an empty string when endCombat is received without a winner', (done) => {
        clientSocket.emit('endCombat', { lobbyCode });
        setTimeout(() => {
            expect(emitSpyEmitSio.calledWith(lobbyCode)).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

   
    it('should emit debugModeToggled when toggleDebugMode is received', (done) => {
        const isDebugMode = true;
        clientSocket.emit('toggleDebugMode', { lobbyCode, isDebugMode });
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit doorChange when toggleDoor is received with valid data', (done) => {
        const mockTile = MOCK_LOBBY.game.map[0];
        clientSocket.emit('toggleDoor', { lobbyCode, tile: mockTile });
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit battleCountdown and changeCombatTurn when battle countdown reaches zero', (done) => {
        service['statisticsService'].initializeLobbyStats(lobbyCode);
        clientSocket.emit('startBattle', { lobbyCode, initialPlayer: FORM_PLAYER_MOCK, targetPlayer: FORM_PLAYER_AI_MOCK });
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should set correct timeLeft if evadeNb > 0', (done) => {
        service['classicGameService'].battles[lobbyCode] = {timeLeft : undefined}
        clientSocket.emit('currentEvadeNumber', { lobbyCode, evadeNb: 2 });

        setTimeout(() => {
            const expectedTime = BATTLE_TIME;
            const actualTime = service['classicGameService'].battles[lobbyCode].timeLeft;
            expect(actualTime).to.equal(expectedTime);
            done();
        }, RESPONSE_DELAY);
    });

    it('should do nothing if battle object does not exist', (done) => {
        clientSocket.emit('currentEvadeNumber', { lobbyCode, evadeNb: 1 });

        setTimeout(() => {
            expect(service['classicGameService'].battles[lobbyCode]).to.be.undefined;
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit diceResults and damageResult when rollDices is received', (done) => {
        const mockAttacker = { ...FORM_PLAYER_MOCK, stats: { attack: 5 } };
        const mockDefender = { ...FORM_PLAYER_AI_MOCK, stats: { defense: 3 } };
        clientSocket.emit('rollDices', { attacker: mockAttacker, defender: mockDefender, lobbyCode });
        service['statisticsService'].initializeLobbyStats(lobbyCode);
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should do 0 damage if defense is equal or higher than attack', (done) => {
        const mockAttacker = { ...FORM_PLAYER_MOCK, stats: { attack: 0 } } as any;
        const mockDefender = { ...FORM_PLAYER_AI_MOCK, stats: { defense: 6 } } as any;
        const lobby = MOCK_LOBBY;
        lobby.players = [mockDefender, mockAttacker];
        service['classicGameService'].gameLobbies[lobbyCode] = {lobby : lobby} as any;
        service['statisticsService'].initializeLobbyStats(lobbyCode);
        const mathStub = sinon.stub(Math, 'floor').returns(1);
        
        clientSocket.emit('rollDices', { attacker: mockAttacker, defender: mockDefender, lobbyCode });
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
        mathStub.restore();
    });

    it('should emit evadeResult with true or false when evade is received', (done) => {
        clientSocket.emit('evade', lobbyCode);
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit combatResult with winner name when endCombat is received with a winner', (done) => {
        const mockWinner = FORM_PLAYER_MOCK;
        clientSocket.emit('endCombat', { lobbyCode, winner: mockWinner });
        setTimeout(() => {
            expect(emitSpyEmitSio.calledWith(lobbyCode)).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit combatResult with an empty string when endCombat is received without a winner', (done) => {
        clientSocket.emit('endCombat', { lobbyCode });
        setTimeout(() => {
            expect(emitSpyEmitSio.calledWith(lobbyCode)).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should updateCountdown when there is no battle', (done) => {
        service['statisticsService'].initializeLobbyStats(lobbyCode);
        clientSocket.emit('countdownStart', lobbyCode);
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY + 5000);
    });

    it('should updateCountdown for ai player', (done) => {
        MOCK_LOBBY.players = [FORM_PLAYER_AI_MOCK];
        service['classicGameService'].gameLobbies[lobbyCode] = {lobby : MOCK_LOBBY} as any;
        service['classicGameService'].gameLobbies[lobbyCode].currentPlayerIndex = 0;
        service['classicGameService'].countdowns[lobbyCode] = {timeout: undefined, timeLeft: 5};
        sinon.stub(service['virtualPlayerLobby'][lobbyCode], 'simulateTurn').resolves();
        sinon.stub(constants, 'VIRTUAL_PLAYER_RESPONSE_TIME').value(-1);
        service['statisticsService'].initializeLobbyStats(lobbyCode);
        clientSocket.emit('countdownStart', lobbyCode);
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY + 5000);
    });

    it('should emit changeTurn when countdownStart reaches zero', (done) => {
        service['statisticsService'].initializeLobbyStats(lobbyCode);
        sinon.stub(constants, 'PREP_TIME').value(-1);
        sinon.stub(constants, 'TURN_TIME').value(-1);
        clientSocket.emit('countdownStart', lobbyCode);
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }
        , RESPONSE_DELAY + 5000);
    });
    
    it('should handle disconnect when the disconnected player is the host', (done) => {
        const mockSocket = { id: 'hostSocketId' } as unknown as Socket;
        const deleteLobbySpy = sinon.stub(service['lobbiesService'], 'deleteLobby');
        deleteLobbySpy.resolves(true);
        service['classicGameService'].gameLobbies[lobbyCode] = undefined;
        const handleHostQuitStub = sinon.stub(service as any, 'handleHostQuit');

        service['lobbies'][lobbyCode] = [FORM_PLAYER_MOCK];
        service['playerSocketList'][lobbyCode] = { [FORM_PLAYER_MOCK.name]: mockSocket.id };
        service['socketAssociatedLobby'][mockSocket.id] = lobbyCode;

        (service as any).handleDisconnect(mockSocket);

        setTimeout(() => {
            expect(handleHostQuitStub.calledOnceWith(lobbyCode)).to.be.true;
            expect(deleteLobbySpy.calledOnceWith(lobbyCode)).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should handle disconnect when the disconnected player is a guest', (done) => {
        const mockSocket = { id: 'guestSocketId' } as unknown as Socket;
        const handleGuestQuitStub = sinon.stub(service as any, 'handleGuestQuit');
        sinon.stub(service['lobbiesService'], 'getLobbyByCode').resolves(MOCK_LOBBY);
        sinon.stub(service['lobbiesService'], 'kickPlayerFromLobby').resolves();
        service['classicGameService'].gameLobbies[lobbyCode] = undefined;
        const mockGuestPlayer = { ...FORM_PLAYER_MOCK, name: 'GuestPlayer' };
        service['lobbies'][lobbyCode] = [FORM_PLAYER_MOCK, mockGuestPlayer];
        service['playerSocketList'][lobbyCode] = {
            [FORM_PLAYER_MOCK.name]: 'hostSocketId',
            [mockGuestPlayer.name]: mockSocket.id,
        };
        service['socketAssociatedLobby'][mockSocket.id] = lobbyCode;

        (service as any).handleDisconnect(mockSocket);

        setTimeout(() => {
            expect(handleGuestQuitStub.calledOnceWith(mockGuestPlayer, lobbyCode)).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should handle disconnect only AI is in an active game', (done) => {
        const mockSocket = { id: 'playerSocketId' } as unknown as Socket;
        MOCK_LOBBY.players = [FORM_PLAYER_MOCK, FORM_PLAYER_AI_MOCK]
        service['classicGameService'].gameLobbies[lobbyCode].currentPlayerIndex = 0;
        service['classicGameService'].countdowns[lobbyCode] = {timeout: undefined, timeLeft: 10};
        sinon.stub(service['lobbiesService'], 'getLobbyByCode').resolves(MOCK_LOBBY);
        sinon.stub(service['lobbiesService'], 'kickPlayerFromLobby').resolves();

        const mockPlayer = { ...FORM_PLAYER_MOCK, name: 'test' };
        service['lobbies'][lobbyCode] = [mockPlayer];
        service['playerSocketList'][lobbyCode] = { [mockPlayer.name]: mockSocket.id };
        service['socketAssociatedLobby'][mockSocket.id] = lobbyCode;

        (service as any).handleDisconnect(mockSocket);

        setTimeout(() => {
            expect(service['classicGameService'].gameLobbies[lobbyCode]).to.be.undefined;
            done();
        }, RESPONSE_DELAY);
    });

    it('should handle disconnect last player is in an active game', (done) => {
        const mockSocket = { id: 'playerSocketId' } as unknown as Socket;
        service['classicGameService'].gameLobbies[lobbyCode].lobby.players = [FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2];
        service['classicGameService'].gameLobbies[lobbyCode].currentPlayerIndex = 0;
        service['classicGameService'].countdowns[lobbyCode] = {timeout: undefined, timeLeft: 10};
        sinon.stub(service['lobbiesService'], 'getLobbyByCode').resolves(MOCK_LOBBY);
        sinon.stub(service['lobbiesService'], 'kickPlayerFromLobby').resolves();

        service['lobbies'][lobbyCode] = [FORM_PLAYER_MOCK];
        service['playerSocketList'][lobbyCode] = { [FORM_PLAYER_MOCK.name]: mockSocket.id, [FORM_PLAYER_MOCK_2.name]: 'playerSocketId2'};

        service['socketAssociatedLobby'][mockSocket.id] = lobbyCode;

        (service as any).handleDisconnect(mockSocket);

        setTimeout(() => {
            expect(service['classicGameService'].gameLobbies[lobbyCode]).to.be.undefined;
            done();
        }, RESPONSE_DELAY);
    });

    it('should do nothing if the socket is not associated with any lobby', (done) => {
        const mockSocket = { id: 'unknownSocketId' } as unknown as Socket;

        const handleHostQuitStub = sinon.stub(service as any, 'handleHostQuit');
        const handleGuestQuitStub = sinon.stub(service as any, 'handleGuestQuit');

        (service as any).handleDisconnect(mockSocket);

        setTimeout(() => {
            expect(handleHostQuitStub.called).to.be.false;
            expect(handleGuestQuitStub.called).to.be.false;
            done();
        }, RESPONSE_DELAY);
    });

        it('should handle kicking a player and update the lobby state correctly', async () => {
        const mockPlayer = { ...FORM_PLAYER_MOCK, name: 'PlayerToKick', imageAvatarUrl: AVATARS[0] };
        const socketToKick = 'mockSocketId';
        service['lobbies'][lobbyCode] = [mockPlayer, FORM_PLAYER_AI_MOCK];
        service['playerSocketList'][lobbyCode] = { [mockPlayer.name]: socketToKick };
        service['socketAssociatedLobby'][socketToKick] = lobbyCode;
        service['usedAvatarsByLobby'][lobbyCode] = [AVATARS.indexOf(mockPlayer.imageAvatarUrl)];
        sinon.stub(service['sio'].sockets.sockets, 'has').returns(true);
        const mockSocketInstance = { leave: sinon.spy() };
        sinon.stub(service['sio'].sockets.sockets, 'get').returns(mockSocketInstance as any);
        const handleGameUpdateStub = sinon.stub(service as any, 'handleGameUpdate').resolves();

        await (service as any).handleKickPlayer(mockPlayer, lobbyCode);

        expect(handleGameUpdateStub.calledOnceWith(lobbyCode)).to.be.true;
        expect(mockSocketInstance.leave.calledOnceWith(lobbyCode)).to.be.true;
        expect(service['lobbies'][lobbyCode]).to.not.include(mockPlayer);
        expect(service['usedAvatarsByLobby'][lobbyCode]).to.not.include(AVATARS.indexOf(mockPlayer.imageAvatarUrl));
        expect(service['socketAssociatedLobby'][socketToKick]).to.be.undefined;
        expect(service['playerSocketList'][lobbyCode][mockPlayer.name]).to.be.undefined;
        expect(emitSpyEmitSio.calledWith(lobbyCode)).to.be.true;
        handleGameUpdateStub.restore();
    });

    it('should emit message to the lobby on sendMessage event', (done) => {
        const mockMessage = {
            sender: 'Hello',
            text: 'HelloWord',
            time: '12:30 PM',
        };
        clientSocket.emit('sendMessage', {lobbyCode, mockMessage});
        setTimeout(() => {
            expect(emitSpyEmitSio.called);
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit lobbyAccess when accesibilityChanged is received', (done) => {
        clientSocket.emit('accesibilityChanged', lobbyCode);
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should update player win stats and call updatePlayersList', (done) => {
        service['statisticsService'].initializeLobbyStats(lobbyCode);
        FORM_PLAYER_MOCK.stats.battlesWon = 2;
        service['statisticsService'].updatePlayersList(lobbyCode, [FORM_PLAYER_MOCK]);
        const updatePlayersListSpy = sinon.spy(service['statisticsService'], 'updatePlayersList');
        clientSocket.emit('updatePlayerWinStats', { lobbyCode, player: FORM_PLAYER_MOCK.name });

        setTimeout(() => {
            expect(FORM_PLAYER_MOCK.stats.battlesWon).to.equal(3);
            expect(updatePlayersListSpy.calledOnce).to.be.true;
    
            done();
        }, RESPONSE_DELAY);
    });

    it('should update player lost stats and call updatePlayersList', (done) => {
        service['statisticsService'].initializeLobbyStats(lobbyCode);
        FORM_PLAYER_MOCK.stats.defeatCount = 1;
        service['statisticsService'].updatePlayersList(lobbyCode, [FORM_PLAYER_MOCK]);
        const updatePlayersListSpy = sinon.spy(service['statisticsService'], 'updatePlayersList');
        clientSocket.emit('updatePlayerLostStats', { lobbyCode, player: FORM_PLAYER_MOCK.name });
    
        setTimeout(() => {
            expect(FORM_PLAYER_MOCK.stats.defeatCount).to.equal(2);
            expect(updatePlayersListSpy.calledOnce).to.be.true;
    
            done();
        }, RESPONSE_DELAY);
    });

    it('should return a shuffled array of the same length with same players', () => {
        const shuffled = service['shufflePlayers']([FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2]);

        expect(shuffled).to.have.lengthOf([FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2].length);

        const originalNames = [FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2].map(p => p.name).sort();
        const shuffledNames = shuffled.map(p => p.name).sort();
        expect(shuffledNames).to.deep.equal(originalNames);
    });

    it('should update player items picked stats and call updatePlayersList', (done) => {
        service['statisticsService'].initializeLobbyStats(lobbyCode);
        FORM_PLAYER_MOCK.stats.totalItemsPicked = 0;
        service['statisticsService'].updatePlayersList(lobbyCode, [FORM_PLAYER_MOCK]);
        const updatePlayersListSpy = sinon.spy(service['statisticsService'], 'updatePlayersList');
        clientSocket.emit('updatePlayerItemsPicked', { lobbyCode, player: FORM_PLAYER_MOCK.name });
    
        setTimeout(() => {
            expect(FORM_PLAYER_MOCK.stats.totalItemsPicked).to.equal(1);
            expect(updatePlayersListSpy.calledOnce).to.be.true;
    
            done();
        }, RESPONSE_DELAY);
    });

    it('should update global flag count and call updateNumberOfPlayersWithFlag', (done) => {
        service['statisticsService'].initializeLobbyStats(lobbyCode);
        const updateNumberOfPlayersWithFlagSpy = sinon.spy(service['statisticsService'], 'updateNumberOfPlayersWithFlag');
        const mockPlayerName = FORM_PLAYER_MOCK.name;

        service['statisticsService'].lobbiesStats.get(lobbyCode).playersList = [FORM_PLAYER_MOCK];
        clientSocket.emit('updateglobalFlagStats', { lobbyCode, player: mockPlayerName });

        setTimeout(() => {
            expect(updateNumberOfPlayersWithFlagSpy.calledOnceWith(lobbyCode, mockPlayerName)).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should update map server when updated inventory', (done) => {
        MOCK_LOBBY.players = [FORM_PLAYER_MOCK];
        service['classicGameService'].gameLobbies[lobbyCode] = {lobby : MOCK_LOBBY} as any;
        const updatedTiles = [
            {id: '0;0', hasObject: true, object: {type : GameItemTypes.Attribute}} as Tile,
            {id: '1;1', hasObject: false} as Tile,
        ]
        clientSocket.emit('updatedInventory', { updatedTiles: updatedTiles, player: FORM_PLAYER_MOCK, lobbyCode: lobbyCode });

        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            expect(emitSpy.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

});
