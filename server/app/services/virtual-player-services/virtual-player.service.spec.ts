import { Application } from "@app/app";
import { FORM_PLAYER_MOCK } from "@common/constants/form-player-constants";
import { MOCK_LOBBY, MOCK_LOBBY_SHORTEST_PATH } from "@common/constants/mock-constants";
import { GET_REACHABLE_MAP, GET_REACHABLE_RESULT, GET_SHORTEST_PATH_RESULT } from "@common/constants/mock-map-constants";
import { Server } from "app/server";
import { expect } from "chai";
import sinon from "sinon";
import { io as ioClient, Socket } from 'socket.io-client';
import Container from "typedi";
import { VirtualPlayerService } from "./virtual-player.service";
import { TileTypes } from "@common/enums/tile-type";
import { Tile } from "@common/interfaces/tile";


describe('Virtual players service tests', () => {
    let service: VirtualPlayerService;
    let server: Server;
    let clientSocket: Socket
    const urlString = 'http://localhost:3000';
    const lobbyCode = MOCK_LOBBY.code;
    // const mockSocketInstance = { leave: sinon.spy() };
    let emitSpyEmitSio = sinon.spy();
    let emitSpy = sinon.spy();
    beforeEach(async () => {
        const app = Container.get(Application);
        server = new Server(app);
        server.init();
        server['classicGameService'].gameLobbies[lobbyCode] = {lobby : MOCK_LOBBY} as any;
        service = new VirtualPlayerService(server['socketManager']['sio'], server['socketManager']['classicGameService'], lobbyCode);
        clientSocket = ioClient(urlString);
        emitSpy = sinon.spy(clientSocket, 'emit');
        emitSpyEmitSio = sinon.spy(service['sio'], 'to');
    });
    afterEach(() => {
        clientSocket.close();
        service['sio'].close();
        // eslint-disable-next-line import/no-named-as-default-member
        sinon.restore();
    });

    it('should simulate turn', () => {
        expect(true).to.be.true;
        expect(emitSpyEmitSio.called).to.be.false;
        expect(emitSpy.called).to.be.false;
    });

    describe('Algorithms', () => { 
        it('should return an array of reacheble tiles', () => {
            service['lobby'].game.map = [...GET_REACHABLE_MAP];
            service['remainingMoves'] = 4;
            const result = service['getReachableTiles'](FORM_PLAYER_MOCK);
            GET_REACHABLE_RESULT.forEach((tile) => {
                expect(result).to.deep.include(tile);
            });
        });

        it('should return an array of the shortest path', () => {
            const tileEnd: Tile = { type: TileTypes.Ice, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' };
            service['lobby'] = { ...MOCK_LOBBY_SHORTEST_PATH };
            const moves = service['findShortestPath'](FORM_PLAYER_MOCK, tileEnd);
            console.log(moves);
            expect(moves.path.length).to.be.equal(GET_SHORTEST_PATH_RESULT.length);
            GET_SHORTEST_PATH_RESULT.forEach((tile) => {
                expect(moves).to.contain(tile);
            });
        });

    });
});