import * as http from 'http';
import * as io from 'socket.io';
import { FormPlayer } from '../../../../client/src/app/interfaces/form-player';

export class SocketManager {
    private sio: io.Server;
    private lobbies: { [code: string]: FormPlayer[] };
    private playerSocketList: { [name: string]: string } = {}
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
                if (!this.lobbies[lobbyCode]) {
                    this.lobbies[lobbyCode] = [];
                }
                this.lobbies[lobbyCode] = [organisator];
                this.playerSocketList[organisator.name] = socket.id;
                socket.join(lobbyCode);
            });

            socket.on('joinLobbyTemporary', (lobbyCode) => {       
                socket.join(lobbyCode);
            });

            socket.on('joinLobby', ({ player, lobbyCode }) => {
                socket.leave(lobbyCode);
                this.lobbies[lobbyCode] = this.lobbies[lobbyCode].concat([player]);
                this.playerSocketList[player.name] = socket.id;
                socket.join(lobbyCode);
                this.sio.to(lobbyCode).emit('updatePlayerList', this.lobbies[lobbyCode]);
            });

            socket.on('kickPlayer', ({ player, lobbyCode }) => {
                this.lobbies[lobbyCode] = this.lobbies[lobbyCode].filter(p => p.name !== player.name);
                this.sio.to(lobbyCode).emit('updatePlayerList', this.lobbies[lobbyCode]); 
                const socketToKick = this.playerSocketList[player.name]
                this.sio.to(socketToKick).emit('kickedFromLobby', { message: 'Vous avez été renvoyé du lobby' });
                this.sio.sockets.sockets.get(socketToKick).leave(lobbyCode);
                delete this.playerSocketList[player.name];
            });
        });
    }
}
