import { AVATARS } from '@common/constants/form-player-constants';
import { FormPlayer } from '@common/interfaces/form-player';
import * as http from 'http';
import * as io from 'socket.io';

export class SocketManager {
    private sio: io.Server;
    private lobbies: { [code: string]: FormPlayer[] };
    private playerSocketList: { [lobby: string]: { [playerName: string]: string } } = {};
    private usedAvatarsByLobby: { [lobby: string]: number[] } = {};

    constructor(server: http.Server) {
        this.sio = new io.Server(server, {
            cors: { origin: '*', methods: ['GET', 'POST'] },
        });
        this.lobbies = {};
        this.usedAvatarsByLobby = {};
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
                if (!this.lobbies[lobbyCode]) 
                    this.lobbies[lobbyCode] = [];
                if(!this.usedAvatarsByLobby[lobbyCode]) 
                    this.usedAvatarsByLobby[lobbyCode] = [AVATARS.indexOf(organisator.imageAvatarUrl)];    
                this.lobbies[lobbyCode] = [organisator];
                this.playerSocketList[lobbyCode] = { [organisator.name]: socket.id };
                socket.join(lobbyCode);
            });

            socket.on('joinLobbyTemporary', (lobbyCode) => {       
                socket.join(lobbyCode);
                this.sio.to(socket.id).emit('avatarListUpdated', this.usedAvatarsByLobby[lobbyCode]);
            });
            
            socket.on('leaveTemporaryLobby', ({lobbyCode, selectedAvatar}) => {       
                socket.leave(lobbyCode);
                if (selectedAvatar !== undefined) {
                    console.log("ci");
                    const indexToRemove = this.usedAvatarsByLobby[lobbyCode].indexOf(selectedAvatar);
                    this.usedAvatarsByLobby[lobbyCode].splice(indexToRemove, 1);
                }
                this.sio.to(lobbyCode).emit('avatarListUpdated', this.usedAvatarsByLobby[lobbyCode]);
            });

            socket.on('selectAvatar', ({index, lobbyCode, oldIndex}) => {
                if (!this.usedAvatarsByLobby[lobbyCode].includes(index)) {
                    this.usedAvatarsByLobby[lobbyCode].push(index);
                }
                if (oldIndex !== undefined) {
                    const indexToRemove = this.usedAvatarsByLobby[lobbyCode].indexOf(oldIndex);
                    this.usedAvatarsByLobby[lobbyCode].splice(indexToRemove, 1);
                }
                socket.to(lobbyCode).emit('avatarListUpdated', this.usedAvatarsByLobby[lobbyCode]);
            });

            socket.on('joinLobby', ({ player, lobbyCode }) => {
                socket.leave(lobbyCode);
                this.lobbies[lobbyCode] = this.lobbies[lobbyCode].concat([player]);
                this.playerSocketList[lobbyCode][player.name] = socket.id;
                socket.join(lobbyCode);
                this.sio.to(lobbyCode).emit('updatePlayerList', this.lobbies[lobbyCode]);
            });
            
            socket.on('hostQuit', (lobbyCode : string) => {
                this.sio.to(lobbyCode).emit('hostQuit', { message: "L'organisateur a quitté le lobby" });
                const players = this.lobbies[lobbyCode];
                for(const player of players) {
                    const socketToKick = this.playerSocketList[lobbyCode][player.name];
                    this.sio.sockets.sockets.get(socketToKick).leave(lobbyCode);
                    delete this.playerSocketList[lobbyCode][player.name];
                }
                delete this.lobbies[lobbyCode];
                delete this.usedAvatarsByLobby[lobbyCode];
            }); 

            socket.on('guestLeaveLobby', ({player, lobbyCode}) => {
                
                this.lobbies[lobbyCode] = this.lobbies[lobbyCode].filter(p => p.name !== player.name);
                this.sio.to(lobbyCode).emit('updatePlayerList', this.lobbies[lobbyCode]); 

                const socketToKick = this.playerSocketList[lobbyCode][player.name];
                this.sio.sockets.sockets.get(socketToKick).leave(lobbyCode);
                if (this.usedAvatarsByLobby[lobbyCode]) {
                    const playerAvatarIndex = AVATARS.indexOf(player.imageAvatarUrl);
                    this.usedAvatarsByLobby[lobbyCode] = this.usedAvatarsByLobby[lobbyCode].filter(index => index !== playerAvatarIndex);
                    console.log(playerAvatarIndex);
                }
                this.sio.to(lobbyCode).emit('avatarListUpdated', this.usedAvatarsByLobby[lobbyCode]);
                this.sio.to(lobbyCode).emit('guestLeftLobby', { message: `${player.name} a quitté le lobby.` });
                delete this.playerSocketList[lobbyCode][player.name];
            });
            
            socket.on('kickPlayer', ({ player, lobbyCode }) => {
                const socketToKick = this.playerSocketList[lobbyCode][player.name];
                this.sio.to(socketToKick).emit('kickedFromLobby', { message: 'Vous avez été renvoyé du lobby' });
                this.sio.sockets.sockets.get(socketToKick).leave(lobbyCode);

                this.lobbies[lobbyCode] = this.lobbies[lobbyCode].filter(p => p.name !== player.name);
                
                if (this.usedAvatarsByLobby[lobbyCode]) {
                    const playerAvatarIndex = AVATARS.indexOf(player.imageAvatarUrl);
                    this.usedAvatarsByLobby[lobbyCode] = this.usedAvatarsByLobby[lobbyCode].filter(index => index !== playerAvatarIndex);
                }
                this.sio.to(lobbyCode).emit('avatarListUpdated', this.usedAvatarsByLobby[lobbyCode]);
                this.sio.to(lobbyCode).emit('updatePlayerList', this.lobbies[lobbyCode]); 
                delete this.playerSocketList[lobbyCode][player.name];
            });
        });
    }
}
