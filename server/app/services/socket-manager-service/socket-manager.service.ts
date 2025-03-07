import * as http from 'http';
import * as io from 'socket.io';

export class SocketManager {
    private sio: io.Server;
    //private rooms: { [host: string]: string[] };
    constructor(server: http.Server) {
        this.sio = new io.Server(server, {
            cors: { origin: '*', methods: ['GET', 'POST'] },
        });
    }

    handleSockets(): void {
        
        this.sio.on('connection', (socket) => {
            console.log(`Connexion par l'utilisateur avec id : ${socket.id}`);
            // eslint-disable-next-line @typescript-eslint/no-empty-function
            
            socket.on('testSocket', (callback) => {
                callback({message:'testSocket works'});
            });
            
            socket.on('disconnect', () => {});
        });
    }
}
