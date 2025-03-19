/* eslint-disable */  // pour avoir des mock de SocketInstance, les seuls erreurs sont en lien avec les setTimeOut et les any utilisés pour les tests on a donc désactiver le lint
import { Application } from '@app/app';
import { SocketManager } from '@app/services/socket-manager-service/socket-manager.service';
import { AVATARS, FORM_PLAYER_AI_MOCK, FORM_PLAYER_MOCK } from '@common/constants/form-player-constants';
import { MOCK_LOBBY } from '@common/constants/mock-constants';
import { Server } from 'app/server';
import { expect } from 'chai';
import { assert } from 'console';
import sinon from 'sinon';
import { io as ioClient, Socket } from 'socket.io-client';
import { Container } from 'typedi';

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
        sinon.stub(console, 'log');
        emitSpy = sinon.spy(clientSocket, 'emit');
        emitSpyEmitSio = sinon.spy(service['sio'], 'to');
        service['lobbies'][lobbyCode] = [];
        service['playerSocketList'][lobbyCode] = {};
        service['socketAssociatedLobby'] = {};
        service['usedAvatarsByLobby'][lobbyCode] = [];
        service['countdowns'] = {};
        service['battles'] = {};
        service['battleTimeouts'][lobbyCode] = { timeout: 10 as unknown as NodeJS.Timeout };
        service['battles'][lobbyCode] = { timeLeft: 5 };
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

    it('should handle guest disconnections and call disconnectGuest', (done) => {
        const disconnectGuestSpy = sinon.spy(service['lobbiesService'], 'disconnectGuest');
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
                    expect(calledLobbyCode).to.equal(lobbyCode);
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
        service['lobbies'][lobbyCode] = [FORM_PLAYER_MOCK];
        service['playerSocketList'][lobbyCode] = { [FORM_PLAYER_MOCK.name]: clientSocket.id };
        service['socketAssociatedLobby'][clientSocket.id] = lobbyCode;
        service['usedAvatarsByLobby'][lobbyCode] = [AVATARS.indexOf(FORM_PLAYER_MOCK.imageAvatarUrl)];
        sinon.stub(service['sio'].sockets.sockets, 'get').returns(mockSocketInstance as any);
        clientSocket.emit('guestLeaveLobby', { player: FORM_PLAYER_MOCK, lobbyCode });
        setTimeout(() => {
            expect(service['lobbies'][lobbyCode]).to.not.include(FORM_PLAYER_MOCK);
            expect(service['socketAssociatedLobby'][clientSocket.id]).to.be.undefined;
            expect(service['playerSocketList'][lobbyCode][FORM_PLAYER_MOCK.name]).to.be.undefined;
            expect(service['usedAvatarsByLobby'][lobbyCode]).to.not.include(AVATARS.indexOf(FORM_PLAYER_MOCK.imageAvatarUrl));
            assert(mockSocketInstance.leave.called);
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
        clientSocket.emit('getPlayerOrder', lobbyCode);
        setTimeout(() => {
            expect(emitSpy.called).to.be.true;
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
        service['countdowns'][lobbyCode] = { timeout: null as unknown as NodeJS.Timeout, timeLeft: 10 };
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
        const mockTile = { x: 1, y: 1 };
        clientSocket.emit('toggleDoor', { lobbyInfo: { lobbyCode: lobbyCode, tile: mockTile } });
        setTimeout(() => {
            expect(emitSpy.calledWith(lobbyCode)).to.be.false;
            expect(emitSpy.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit updateCountdown when countdownStart is received', (done) => {
        service['countdowns'][lobbyCode] = { timeout: null as unknown as NodeJS.Timeout, timeLeft: 10 };
        clientSocket.emit('countdownStart', lobbyCode);
        setTimeout(() => {
            expect(emitSpy.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit movePlayerFromTileToTile when validMovement is received', (done) => {
        const mockPath = [{ x: 0, y: 0 }, { x: 1, y: 1 }];
        clientSocket.emit('validMovement', { path: mockPath, lobbyCode: lobbyCode });
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit playerTeleported when teleportPlayer is received', (done) => {
        const mockPath = [{ x: 0, y: 0 }, { x: 1, y: 1 }];
        clientSocket.emit('teleportPlayer', { path: mockPath, lobbyCode: lobbyCode });
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit startBattle when startBattle is received', (done) => {
        clientSocket.emit('startBattle', { lobbyCode, initialPlayer: FORM_PLAYER_MOCK, targetPlayer: FORM_PLAYER_AI_MOCK });
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should reverse the players when the targer player speed is greater than the initial player', (done) => {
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
        clientSocket.emit('startBattle', { lobbyCode, initialPlayer: FORM_PLAYER_MOCK, targetPlayer: FORM_PLAYER_AI_MOCK });
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY + 5000)
    });

    it('should emit damageResult when rollDices is received', (done) => {
        const mockAttacker = FORM_PLAYER_MOCK;
        const mockDefender = FORM_PLAYER_AI_MOCK;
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

    it('should emit gameWinner when gameOverWin is received', (done) => {
        const mockWinnerName = 'WinnerPlayer';
        clientSocket.emit('gameOverWin', { lobbyCode, winnerName: mockWinnerName });
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should end combat turn when endCombatTurn is received', (done) => {
        clientSocket.emit('endCombatTurn', lobbyCode);
        setTimeout(() => {
            expect(service['battles'][lobbyCode].timeLeft).to.equal(-1);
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
        service['battleTimeouts'][lobbyCode] = { timeout: setInterval(() => {}, 1000) as unknown as NodeJS.Timeout };

        clientSocket.emit('endCombat', { lobbyCode, winner: mockWinner });
        setTimeout(() => {
            expect(emitSpyEmitSio.calledWith(lobbyCode)).to.be.true;
            expect(service['battleTimeouts'][lobbyCode]).to.be.undefined;
            expect(service['battles'][lobbyCode]).to.be.undefined;
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit combatResult with an empty string when endCombat is received without a winner', (done) => {
        service['battleTimeouts'][lobbyCode] = { timeout: setInterval(() => {}, 1000) as unknown as NodeJS.Timeout };

        clientSocket.emit('endCombat', { lobbyCode });
        setTimeout(() => {
            expect(emitSpyEmitSio.calledWith(lobbyCode)).to.be.true;
            expect(service['battleTimeouts'][lobbyCode]).to.be.undefined;
            expect(service['battles'][lobbyCode]).to.be.undefined;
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
        const mockTile = { x: 2, y: 2 };
        clientSocket.emit('toggleDoor', { lobbyCode, tile: mockTile });
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit battleCountdown and changeCombatTurn when battle countdown reaches zero', (done) => {
        service['battles'][lobbyCode] = { timeLeft: 0 };
        service['battleTimeouts'][lobbyCode] = { timeout: setInterval(() => {}, 1000) as unknown as NodeJS.Timeout };
        clientSocket.emit('startBattle', { lobbyCode, initialPlayer: FORM_PLAYER_MOCK, targetPlayer: FORM_PLAYER_AI_MOCK });
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit diceResults and damageResult when rollDices is received', (done) => {
        const mockAttacker = { ...FORM_PLAYER_MOCK, stats: { attack: 5 } };
        const mockDefender = { ...FORM_PLAYER_AI_MOCK, stats: { defense: 3 } };
        clientSocket.emit('rollDices', { attacker: mockAttacker, defender: mockDefender, lobbyCode });
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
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
        service['battleTimeouts'][lobbyCode] = { timeout: setInterval(() => {}, 1000) as unknown as NodeJS.Timeout };

        clientSocket.emit('endCombat', { lobbyCode, winner: mockWinner });
        setTimeout(() => {
            expect(emitSpyEmitSio.calledWith(lobbyCode)).to.be.true;
            expect(service['battleTimeouts'][lobbyCode]).to.be.undefined;
            expect(service['battles'][lobbyCode]).to.be.undefined;
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit combatResult with an empty string when endCombat is received without a winner', (done) => {
        service['battleTimeouts'][lobbyCode] = { timeout: setInterval(() => {}, 1000) as unknown as NodeJS.Timeout };

        clientSocket.emit('endCombat', { lobbyCode });
        setTimeout(() => {
            expect(emitSpyEmitSio.calledWith(lobbyCode)).to.be.true;
            expect(service['battleTimeouts'][lobbyCode]).to.be.undefined;
            expect(service['battles'][lobbyCode]).to.be.undefined;
            done();
        }, RESPONSE_DELAY);
    });

    it('should emit playerTeleported when teleportPlayer is received', (done) => {
        const mockPath = [{ x: 0, y: 0 }, { x: 1, y: 1 }];
        clientSocket.emit('teleportPlayer', { path: mockPath, lobbyCode });
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY);
    });

    it('should handle gameOverWin and clean up lobby data', (done) => {
        service['lobbies'][lobbyCode] = [FORM_PLAYER_MOCK, FORM_PLAYER_AI_MOCK];
        service['playerSocketList'][lobbyCode] = { [FORM_PLAYER_MOCK.name]: clientSocket.id };
        service['socketAssociatedLobby'][clientSocket.id] = lobbyCode;
        service['usedAvatarsByLobby'][lobbyCode] = [AVATARS.indexOf(FORM_PLAYER_MOCK.imageAvatarUrl)];
        sinon.stub(service['sio'].sockets.sockets, 'get').returns(mockSocketInstance as any);

        clientSocket.emit('gameOverWin', { lobbyCode, winnerName: FORM_PLAYER_MOCK.name });
        setTimeout(() => {
            expect(service['lobbies'][lobbyCode]).to.be.undefined;
            expect(service['playerSocketList'][lobbyCode]).to.be.undefined;
            expect(service['socketAssociatedLobby'][clientSocket.id]).to.be.undefined;
            expect(service['usedAvatarsByLobby'][lobbyCode]).to.be.undefined;
            done();
        }, RESPONSE_DELAY);
    });

    it('should updateCountdown when there is no battle', (done) => {
        service['battles'][lobbyCode] = undefined;
        service['battleTimeouts'][lobbyCode] = { timeout: setInterval(() => {}, 500) as unknown as NodeJS.Timeout };
        clientSocket.emit('countdownStart', lobbyCode);
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.true;
            done();
        }, RESPONSE_DELAY + 5000);
    });

    it('should emit changeTurn when countdownStart reaches zero', (done) => {
        service['countdowns'][lobbyCode] = { timeout: setInterval(() => {}, 200) as unknown as NodeJS.Timeout, timeLeft: 0 };
        service['gameLobbies'][lobbyCode] = {
            lobby: MOCK_LOBBY,
            currentPlayerIndex: 0,
        };
        clientSocket.emit('countdownStart', lobbyCode);
        setTimeout(() => {
            expect(emitSpyEmitSio.called).to.be.false;
            done();
        }
        , RESPONSE_DELAY + 5000);
    });

    it('should handle guest quitting the game lobby and update state correctly', (done) => {
        const mockPlayer = { ...FORM_PLAYER_MOCK, name: 'GuestPlayer' };
        service['gameLobbies'][lobbyCode] = {
            lobby: { ...MOCK_LOBBY, players: [FORM_PLAYER_MOCK, mockPlayer] },
            currentPlayerIndex: 1,
        };
        service['lobbies'][lobbyCode] = [FORM_PLAYER_MOCK, mockPlayer];
        service['playerSocketList'][lobbyCode] = { [mockPlayer.name]: clientSocket.id };
        service['socketAssociatedLobby'][clientSocket.id] = lobbyCode;
        service['usedAvatarsByLobby'][lobbyCode] = [AVATARS.indexOf(mockPlayer.imageAvatarUrl)];
        service['countdowns'][lobbyCode] = { timeout: setInterval(() => {}, 100) as unknown as NodeJS.Timeout, timeLeft: 10 };
        sinon.stub(service['sio'].sockets.sockets, 'get').returns(mockSocketInstance as any);

        clientSocket.emit('guestLeaveLobby', { player: mockPlayer, lobbyCode });
        setTimeout(() => {
            // Verify player is removed from the game lobby
            expect(service['gameLobbies'][lobbyCode].lobby.players).to.not.include(mockPlayer);

            // Verify currentPlayerIndex is updated correctly
            expect(service['gameLobbies'][lobbyCode].currentPlayerIndex).to.equal(0);

            // Verify lobby is deleted if only AI players remain
            expect(service['gameLobbies'][lobbyCode]).to.be.undefined;

            // Verify countdown is cleared
            expect(service['countdowns'][lobbyCode]).to.be.undefined;

            // Verify player is removed from lobbies and socket associations
            expect(service['lobbies'][lobbyCode]).to.not.include(mockPlayer);
            expect(service['socketAssociatedLobby'][clientSocket.id]).to.be.undefined;
            expect(service['playerSocketList'][lobbyCode][mockPlayer.name]).to.be.undefined;

            // Verify avatar is removed from used avatars
            expect(service['usedAvatarsByLobby'][lobbyCode]).to.not.include(AVATARS.indexOf(mockPlayer.imageAvatarUrl));

            // Verify socket leaves the lobby
            assert(mockSocketInstance.leave.called);

            // Verify events are emitted
            assert(emitSpyEmitSio.calledWith(lobbyCode));
            done();
        }, RESPONSE_DELAY);
    });

    it('should handle guest quitting when they are the current player', (done) => {
        service['countdowns'][lobbyCode] = { timeout: setInterval(() => {}, 200) as unknown as NodeJS.Timeout, timeLeft: 0 };
        //
        const mockPlayer = { ...FORM_PLAYER_MOCK, name: 'CurrentPlayer' };
        service['gameLobbies'][lobbyCode] = {
            lobby: { ...MOCK_LOBBY, players: [mockPlayer, FORM_PLAYER_AI_MOCK] },
            currentPlayerIndex: 0,
        };
        service['lobbies'][lobbyCode] = [mockPlayer, FORM_PLAYER_AI_MOCK];
        service['playerSocketList'][lobbyCode] = { [mockPlayer.name]: clientSocket.id };
        service['socketAssociatedLobby'][clientSocket.id] = lobbyCode;
        service['countdowns'][lobbyCode] = { timeout: setInterval(() => {}, 100) as unknown as NodeJS.Timeout, timeLeft: 10 };
        sinon.stub(service['sio'].sockets.sockets, 'get').returns(mockSocketInstance as any);

        clientSocket.emit('guestLeaveLobby', { player: mockPlayer, lobbyCode });
        setTimeout(() => {
            // Verify countdown is reset
            expect(service['countdowns'][lobbyCode].timeLeft).to.equal(0);

            // Verify player is removed from the game lobby
            expect(service['gameLobbies'][lobbyCode].lobby.players).to.not.include(mockPlayer);

            done();
        }, RESPONSE_DELAY);
    });

    it('should handle guest quitting when only AI players remain', (done) => {        
        const mockPlayer = { ...FORM_PLAYER_MOCK, name: 'GuestPlayer' };
        service['gameLobbies'][lobbyCode] = {
            lobby: { ...MOCK_LOBBY, players: [mockPlayer, FORM_PLAYER_AI_MOCK] },
            currentPlayerIndex: 0,
        };
        service['lobbies'][lobbyCode] = [mockPlayer, FORM_PLAYER_AI_MOCK];
        service['playerSocketList'][lobbyCode] = { [mockPlayer.name]: clientSocket.id };
        service['socketAssociatedLobby'][clientSocket.id] = lobbyCode;
        sinon.stub(service['sio'].sockets.sockets, 'get').returns(mockSocketInstance as any);

        clientSocket.emit('guestLeaveLobby', { player: mockPlayer, lobbyCode });
        setTimeout(() => {
            // Verify game lobby is deleted
            expect(service['gameLobbies'][lobbyCode]).to.be.undefined;

            // Verify lobbiesService.deleteLobby is called
            // expect(service['lobbiesService'].deleteLobby.calledWith(lobbyCode)).to.be.true;

            done();
        }, RESPONSE_DELAY);
    });

});
