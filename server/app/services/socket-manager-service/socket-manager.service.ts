import * as http from 'http';
import * as io from 'socket.io';
import { FormPlayer } from '../../../../client/src/app/interfaces/form-player';

export class SocketManager {
    private sio: io.Server;
    private lobbies: { [code: string]: FormPlayer[] };
    constructor(server: http.Server) {
        this.sio = new io.Server(server, {
            cors: { origin: '*', methods: ['GET', 'POST'] },
        });
        this.lobbies = {};
    }

    handleSockets(): void {
        
        this.sio.on('connection', (socket) => {
            console.log(`Connexion par l'utilisateur avec id : ${socket.id}`);
            // eslint-disable-next-line @typescript-eslint/no-empty-function
            
            socket.on('testSocket', (callback) => {
                callback({message:'testSocket works'});
            });
            
            socket.on('disconnect', () => {});

            socket.on('createLobby', ({organisator, lobbyCode}) => {
                this.lobbies[lobbyCode] = [organisator];
                socket.join(lobbyCode);
            });

            socket.on('joinLobby', ({ player, lobbyCode }) => {
                this.lobbies[lobbyCode].push(player);
                socket.join(lobbyCode);
                this.sio.to(lobbyCode).emit('updatePlayerList', this.lobbies[lobbyCode]);
            });

            socket.on('kickPlayer', ({ player, lobbyCode }) => {
                this.lobbies[lobbyCode] = this.lobbies[lobbyCode].filter(p => p.name !== player.name);
                socket.leave(lobbyCode);
                this.sio.to(lobbyCode).emit('updatePlayerList', this.lobbies[lobbyCode]); 
            });
        });
    }
}
