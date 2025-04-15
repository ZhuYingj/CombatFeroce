import { expect } from "chai";
import { VirtualPlayerService } from "./virtual-player.service";
import sinon from "sinon";
import Container from "typedi";
import { Application } from "@app/app";
import { Server } from "app/server";
import { MOCK_LOBBY } from "@common/constants/mock-constants";
import { io as ioClient, Socket } from 'socket.io-client';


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
});