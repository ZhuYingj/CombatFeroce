import { AVATARS } from '@common/constants/form-player-constants';
import { FormPlayer } from '@common/interfaces/form-player';
import * as http from 'http';
import * as io from 'socket.io';
import { LobbiesService } from '../lobbies-services/lobbies.service';

export class SocketManager {
    private sio: io.Server;
    private lobbiesService: LobbiesService;
    private lobbies: { [code: string]: FormPlayer[] };
    private socketAssociatedLobby: { [socketId: string]: string };
    private usedAvatarsByLobby: { [lobby: string]: number[] }
    private playerSocketList: { [lobby: string]: { [playerName: string]: string } };

    constructor(server: http.Server, lobbiesService: LobbiesService) {
        this.sio = new io.Server(server, {
            cors: { origin: '*', methods: ['GET', 'POST'] },
        });
        this.lobbies = {};
        this.playerSocketList = {};
        this.usedAvatarsByLobby = {};
        this.socketAssociatedLobby = {};
        this.lobbiesService = lobbiesService;
    }

    handleSockets(): void {
        
        this.sio.on('connection', (socket) => {
            console.log(`Connexion par l'utilisateur avec id : ${socket.id}`);
            // eslint-disable-next-line @typescript-eslint/no-empty-function
            
            socket.on('disconnect', () => {
                this.handleDisconnect(socket);
            });

            socket.on('createLobby', ({organisator, lobbyCode}) => {
                this.handleLobbyCreation(socket, organisator, lobbyCode);
            });

            socket.on('virtualPlayerAdded', ({ lobbyCode, players }) => {
                this.handleVirtualPlayerAdded(socket, lobbyCode, players);
            });

            socket.on('joinLobbyTemporary', (lobbyCode) => {       
                socket.join(lobbyCode);
                this.sio.to(socket.id).emit('avatarListUpdated', this.usedAvatarsByLobby[lobbyCode]);
            });
            
            socket.on('leaveTemporaryLobby', ({lobbyCode, selectedAvatar}) => {       
                socket.leave(lobbyCode);
                if (selectedAvatar !== undefined) {
                    if (this.usedAvatarsByLobby[lobbyCode]) 
                        this.usedAvatarsByLobby[lobbyCode] = this.usedAvatarsByLobby[lobbyCode].filter(avatar => avatar !== selectedAvatar);
                }
                this.sio.to(lobbyCode).emit('avatarListUpdated', this.usedAvatarsByLobby[lobbyCode]);
            });

            socket.on('selectAvatar', ({index, lobbyCode, oldIndex}) => {
                if (!this.usedAvatarsByLobby[lobbyCode].includes(index)) 
                    this.usedAvatarsByLobby[lobbyCode].push(index);
                if (oldIndex !== undefined) 
                    this.usedAvatarsByLobby[lobbyCode] = this.usedAvatarsByLobby[lobbyCode].filter(avatar => avatar !== oldIndex);
                socket.to(lobbyCode).emit('avatarListUpdated', this.usedAvatarsByLobby[lobbyCode]);
            });

            socket.on('joinLobby', ({ player, lobbyCode }) => {
                this.handleJoinLobby(socket, player, lobbyCode);
            });
            
            socket.on('hostQuit', (lobbyCode : string) => {
                this.handleHostQuit(lobbyCode);
            }); 

            socket.on('guestLeaveLobby', ({player, lobbyCode}) => {
                this.handleGuestQuit(player, lobbyCode);
            });
            
            socket.on('kickPlayer', ({ player, lobbyCode }) => {
                this.handleKickPlayer(player,lobbyCode);
            });
        });
    }

    private handleVirtualPlayerAdded(socket: io.Socket, lobbyCode: string, players: FormPlayer[]) {
        players.forEach((player: FormPlayer) => {
            if (player.name.startsWith("AI")) {
                const avatarIndex = AVATARS.indexOf(player.imageAvatarUrl);
                const existingIndex = this.usedAvatarsByLobby[lobbyCode].indexOf(avatarIndex);
                if (existingIndex !== -1) 
                    this.usedAvatarsByLobby[lobbyCode].splice(existingIndex, 1);
                this.usedAvatarsByLobby[lobbyCode].push(avatarIndex);
                if (!this.lobbies[lobbyCode].some(existingPlayer => existingPlayer.name === player.name))
                    this.lobbies[lobbyCode].push(player);
                }
            })
        socket.to(lobbyCode).emit('virtualPlayerAdded', this.usedAvatarsByLobby[lobbyCode]);
        socket.to(lobbyCode).emit('updatePlayerList', this.lobbies[lobbyCode]); 
    }

    private handleLobbyCreation( socket: io.Socket, organisator: FormPlayer, lobbyCode: string) {
        if (!this.lobbies[lobbyCode]) 
            this.lobbies[lobbyCode] = [organisator];
        if(!this.usedAvatarsByLobby[lobbyCode]) 
            this.usedAvatarsByLobby[lobbyCode] = [AVATARS.indexOf(organisator.imageAvatarUrl)];    
        this.playerSocketList[lobbyCode] = { [organisator.name]: socket.id };
        this.socketAssociatedLobby[socket.id] = lobbyCode;
        socket.join(lobbyCode);
    }

    private handleJoinLobby(socket: io.Socket, player: FormPlayer, lobbyCode: string) {
        this.socketAssociatedLobby[socket.id] = lobbyCode;
        socket.leave(lobbyCode);
        this.lobbies[lobbyCode] = this.lobbies[lobbyCode].concat([player]);
        this.playerSocketList[lobbyCode][player.name] = socket.id;
        socket.join(lobbyCode);
        this.sio.to(lobbyCode).emit('updatePlayerList', this.lobbies[lobbyCode]);
    }

    private handleDisconnect(socket: io.Socket) {
        console.log(`Deconnexion de l'utilisateur avec id : ${socket.id}`);
        const lobbyCode = this.socketAssociatedLobby[socket.id];
        if(!lobbyCode) return
        const players = this.lobbies[lobbyCode];
        const hostPlayer = players[0];

        if (this.playerSocketList[lobbyCode][hostPlayer.name] === socket.id) {
            this.handleHostQuit(lobbyCode);
            this.lobbiesService.deleteLobby(lobbyCode);
            return;
        } 

        for(const player in this.playerSocketList[lobbyCode]) {
            const playerSocket = this.playerSocketList[lobbyCode][player];
            if(playerSocket === socket.id) {
                let playersInLobby = this.lobbies[lobbyCode];
                let playerDisconnected = playersInLobby.find((p) => p.name === player);
                if(playerDisconnected) {
                    this.handleGuestQuit(playerDisconnected, lobbyCode);
                    console.log(playerDisconnected);
                    this.lobbiesService.disconnectGuest(lobbyCode, playerDisconnected);
                    break;
                }
            }
        }
    }
    
    private handleKickPlayer(player:FormPlayer, lobbyCode: string) {
        const socketToKick = this.playerSocketList[lobbyCode][player.name];
        if (this.sio.sockets.sockets.has(socketToKick)) {
            this.sio.to(socketToKick).emit('kickedFromLobby', { message: 'Vous avez été renvoyé du lobby' });
            this.sio.sockets.sockets.get(socketToKick)?.leave(lobbyCode);
        }
        this.lobbies[lobbyCode] = this.lobbies[lobbyCode].filter(p => p.name !== player.name);
        if (this.usedAvatarsByLobby[lobbyCode]) {
            const playerAvatarIndex = AVATARS.indexOf(player.imageAvatarUrl);
            this.usedAvatarsByLobby[lobbyCode] = this.usedAvatarsByLobby[lobbyCode].filter(index => index !== playerAvatarIndex);
        }
        this.sio.to(lobbyCode).emit('avatarListUpdated', this.usedAvatarsByLobby[lobbyCode]);
        this.sio.to(lobbyCode).emit('updatePlayerList', this.lobbies[lobbyCode]); 
        delete this.socketAssociatedLobby[socketToKick];
        delete this.playerSocketList[lobbyCode][player.name];
    }
    
    private handleHostQuit(lobbyCode: string): void {
        this.sio.to(lobbyCode).emit('hostQuit', { message: "L'organisateur a quitté le lobby" });
        const players = this.lobbies[lobbyCode];
        for (const player of players) {
            if (!player.name.startsWith('AI')) {
                const socketToKick = this.playerSocketList[lobbyCode][player.name];
                this.sio.sockets.sockets.get(socketToKick)?.leave(lobbyCode); 

                delete this.socketAssociatedLobby[socketToKick];
                delete this.playerSocketList[lobbyCode][player.name];
            }
        }
        delete this.lobbies[lobbyCode];
        delete this.playerSocketList[lobbyCode];
        delete this.usedAvatarsByLobby[lobbyCode];
    }

    private handleGuestQuit(player:FormPlayer, lobbyCode: string) {
        this.lobbies[lobbyCode] = this.lobbies[lobbyCode].filter(p => p.name !== player.name);
        this.sio.to(lobbyCode).emit('updatePlayerList', this.lobbies[lobbyCode]); 
        const socketToKick = this.playerSocketList[lobbyCode][player.name];
        const socketInstance = this.sio.sockets.sockets.get(socketToKick);
        if (socketInstance) 
            socketInstance.leave(lobbyCode);
        if (this.usedAvatarsByLobby[lobbyCode]) {
            const playerAvatarIndex = AVATARS.indexOf(player.imageAvatarUrl);
            this.usedAvatarsByLobby[lobbyCode] = this.usedAvatarsByLobby[lobbyCode].filter(index => index !== playerAvatarIndex);
        }
        this.sio.to(lobbyCode).emit('avatarListUpdated', this.usedAvatarsByLobby[lobbyCode]);
        this.sio.to(lobbyCode).emit('guestLeftLobby', { message: `${player.name} a quitté le lobby.` });

        delete this.socketAssociatedLobby[socketToKick];
        delete this.playerSocketList[lobbyCode][player.name];
    }
}