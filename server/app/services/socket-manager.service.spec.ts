import { Server } from 'app/server';
import { SocketManager } from './socket-manager.service';
import { expect } from 'chai';
import sinon from 'sinon';
import { io as ioClient, Socket } from 'socket.io-client';
import { Container } from 'typedi';
import { Application } from '@app/app';

// const RESPONSE_DELAY = 200;
describe('SocketManager service tests', () => {
    let service: SocketManager;
    let server: Server;
    let clientSocket: Socket;

    const urlString = 'http://localhost:3000';

    beforeEach(async () => {
        const app = Container.get(Application);
        server = new Server(app);
        server.init();
        service = server['socketManager'];
        clientSocket = ioClient(urlString);
        // eslint-disable-next-line import/no-named-as-default-member
        sinon.stub(console, 'log'); // stop console.log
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

    it('should handle sockets', () => {
        service.handleSockets();
        expect(service['sio'].listeners('connection')).to.have.lengthOf(1);
    });

    it('should handle disconnections', (done) => {
        service.handleSockets();
        clientSocket.on('connect', () => {
            clientSocket.disconnect();
        });
        clientSocket.on('disconnect', () => {
            done();
        });
    });
});
