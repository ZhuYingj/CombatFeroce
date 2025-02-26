import { Application } from '@app/app';
import { SocketManager } from '@app/services/socket-manager.service';
import { Server } from 'app/server';
import { expect } from 'chai';
import { assert, restore, stub } from 'sinon';
import { io as ioClient, Socket } from 'socket.io-client';
import { Container } from 'typedi';

// const RESPONSE_DELAY = 200;
describe('SocketManager service tests', () => {
    let service: SocketManager;
    let server: Server;
    let clientSocket: Socket;

    const urlString = 'http://localhost:5020'; // 'http://localhost:3000/'

    beforeEach(async () => {
        const app = Container.get(Application);
        server = new Server(app);
        server.init();
        service = server['socketManager'];
        clientSocket = ioClient(urlString);
        stub(console, 'log'); // stop console.log
    });

    afterEach(() => {
        clientSocket.close();
        service['sio'].close();
        restore();
    });

    it('should be created', () => {
        expect(service).to.be.an.instanceOf(SocketManager);
    });

    it('should connect a socket', (done) => {
        clientSocket.on('connect', () => {
            expect(clientSocket.connected).to.be.true;
            done();
        });
    });

    it('should disconnect a socket', (done) => {
        clientSocket.on('connect', () => {
            clientSocket.disconnect();
            expect(clientSocket.connected).to.be.false;
            done();
        });
    });
});
