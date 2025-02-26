/* eslint-disable no-console */
import * as http from 'http';
import * as io from 'socket.io';

export class SocketManager {
    private sio: io.Server;
    // private room: string = 'serverRoom';
    constructor(server: http.Server) {
        this.sio = new io.Server(server, {
            cors: { origin: '*', methods: ['GET', 'POST'] },
        });
    }

    handleSockets(): void {
        this.sio.on('connection', (socket) => {
            console.log('Socket connected: ' + socket.id);

            socket.on('disconnect', (reason) => {
                console.log(`Disconnected with socket : ${socket.id}`);
                console.log(`Disconnect reason : ${reason}`);
            });
        });
    }
}
