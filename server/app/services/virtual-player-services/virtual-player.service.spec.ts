import { expect } from "chai";
import { VirtualPlayerService } from "./virtual-player.service";
import sinon from "sinon";
import Container from "typedi";
import { Application } from "@app/app";
import { Server } from "app/server";
import { MOCK_LOBBY, MOCK_LOBBY_GET_REACHABLE, MOCK_LOBBY_SHORTEST_PATH } from "@common/constants/mock-constants";
import { io as ioClient, Socket } from 'socket.io-client';
import { FORM_PLAYER_MOCK } from "@common/constants/form-player-constants";
import { GET_REACHABLE_RESULT, GET_SHORTEST_PATH_RESULT } from "@common/constants/mock-map-constants";
import { Tile } from "@common/interfaces/tile";
import { TileTypes } from "@common/enums/tile-type";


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

    it('should simulate turn', () => {
        expect(true).to.be.true;
        expect(emitSpyEmitSio.called).to.be.false;
        expect(emitSpy.called).to.be.false;
    });

    describe('Algorithms', () => { 
        it('should return an array of reacheble tiles', () => {
            service['lobby'] = { ...MOCK_LOBBY_GET_REACHABLE };
            service['remainingMoves'] = 4;
            const result = service['getReachableTiles'](FORM_PLAYER_MOCK);
            expect(result.length).to.be.equal(GET_REACHABLE_RESULT.length);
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