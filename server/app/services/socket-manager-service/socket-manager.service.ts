import { GameItem } from '@app/interfaces/game-object';
import { ClassicGameService } from '@app/services/classic-game-service/classic-game.service';
import { LobbiesService } from '@app/services/lobbies-services/lobbies.service';
import { StatisticsService } from '@app/services/statistics-service/statistics.service';
import { BATTLE_TIME, ZERO_EVADE_TIME } from '@common/constants/constants';
import { AVATARS } from '@common/constants/form-player-constants';
import { GameItemTypes } from '@common/enums/game-item-types';
import { TileTypes } from '@common/enums/tile-type';
import { FormPlayer } from '@common/interfaces/form-player';
import { Lobby } from '@common/interfaces/lobby';
import { Tile } from '@common/interfaces/tile';
import * as http from 'http';
import * as io from 'socket.io';

const EVADE_CHANCE = 0.3;
const MIN_ATTACK = 4;
const MAX_ATTACK = 6;
const RANDOM_VALUE = 0.5;
const SERVER_TICK = 50;
const TICK_RATE = 1000/SERVER_TICK;
export class SocketManager {
    private sio: io.Server;
    private lobbiesService: LobbiesService;
    private lobbies: { [code: string]: FormPlayer[] };
    private socketAssociatedLobby: { [socketId: string]: string };
    private usedAvatarsByLobby: { [lobby: string]: number[] };
    private playerSocketList: { [lobby: string]: { [playerName: string]: string } };

    private classicGameService: ClassicGameService;
    private statisticsService: StatisticsService;

    constructor(server: http.Server, lobbiesService: LobbiesService, classicGameService: ClassicGameService) {
        this.sio = new io.Server(server, {
            cors: { origin: '*', methods: ['GET', 'POST'] },
        });
        this.lobbies = {};
        this.playerSocketList = {};
        this.usedAvatarsByLobby = {};
        this.socketAssociatedLobby = {};
        this.lobbiesService = lobbiesService;

        this.classicGameService = classicGameService;
        this.statisticsService = new StatisticsService();
    }

    handleSockets(): void {
        this.sio.on('connection', (socket) => {
            socket.on('disconnect', () => {
                this.handleDisconnect(socket);
            });
            socket.on('createLobby', ({ organisator, lobbyCode }) => {
                this.handleLobbyCreation(socket, organisator, lobbyCode);
            });
            socket.on('virtualPlayerAdded', ({ lobbyCode, players }) => {
                this.handleVirtualPlayerAdded(socket, lobbyCode, players);
            });
            socket.on('joinLobbyTemporary', (lobbyCode) => {
                socket.join(lobbyCode);
                this.sio.to(socket.id).emit('avatarListUpdated', this.usedAvatarsByLobby[lobbyCode]);
            });

            socket.on('leaveTemporaryLobby', ({ lobbyCode, selectedAvatar }) => {
                socket.leave(lobbyCode);
                if (selectedAvatar !== undefined) {
                    if (this.usedAvatarsByLobby[lobbyCode])
                        this.usedAvatarsByLobby[lobbyCode] = this.usedAvatarsByLobby[lobbyCode].filter((avatar) => avatar !== selectedAvatar);
                }
                this.sio.to(lobbyCode).emit('avatarListUpdated', this.usedAvatarsByLobby[lobbyCode]);
            });

            socket.on('selectAvatar', ({ index, lobbyCode, oldIndex }) => {
                if (!this.usedAvatarsByLobby[lobbyCode]?.includes(index)) this.usedAvatarsByLobby[lobbyCode].push(index);
                if (oldIndex !== undefined)
                    this.usedAvatarsByLobby[lobbyCode] = this.usedAvatarsByLobby[lobbyCode].filter((avatar) => avatar !== oldIndex);
                socket.to(lobbyCode).emit('avatarListUpdated', this.usedAvatarsByLobby[lobbyCode]);
            });

            socket.on('joinLobby', async ({ player, lobbyCode }) => {
                await this.handleJoinLobby(socket, player, lobbyCode);
            });

            socket.on('hostQuit', (lobbyCode: string) => {
                this.handleHostQuit(lobbyCode);
            });

            socket.on('guestLeaveLobby', async ({ player, lobbyCode }) => {
                await this.handleGuestQuit(player, lobbyCode);
            });

            socket.on('kickPlayer', async ({ player, lobbyCode }) => {
                await this.handleKickPlayer(player, lobbyCode);
            });

            socket.on('hostStartsGame', (lobby: Lobby) => {
                this.sio.to(lobby.code).emit('navigateToPlayScreen');
            });
            // classic game
            socket.on('getPlayerOrder', (lobby: Lobby) => {
                lobby.players?.sort((a, b) => b.stats.speed - a.stats.speed || Math.random() - RANDOM_VALUE);
                this.sio.to(lobby.code).emit('initializePlayerOrder', lobby);
                this.classicGameService.gameLobbies[lobby.code] = { lobby, currentPlayerIndex: 0 };
            });

            socket.on('countdownStart', (lobbyCode: string) => {
                this.statisticsService.startTimer(lobbyCode);
                this.statisticsService.incrementTurns(lobbyCode);
                this.statisticsService.updatePlayersList(lobbyCode, this.classicGameService.gameLobbies[lobbyCode].lobby.players);

                this.classicGameService.initializeLobbyTurns(lobbyCode);
                this.classicGameService.countdowns[lobbyCode].timeout = setInterval(() => {
                    if (this.classicGameService.countdowns[lobbyCode].timeLeft >= 0) {
                        if (!this.classicGameService.battles[lobbyCode]){
                            this.classicGameService.countdowns[lobbyCode].timeLeft--;
                            this.sio.to(lobbyCode).emit('updateCountdown', (this.classicGameService.countdowns[lobbyCode].timeLeft/TICK_RATE | 0));
                        }
                    } else {
                        const nextTurnIndex = this.classicGameService.resetCountdown(lobbyCode);
                        this.statisticsService.incrementTurns(lobbyCode);
                        this.sio.to(lobbyCode).emit('changeTurn', this.classicGameService.gameLobbies[lobbyCode].lobby.players[nextTurnIndex]);
                    }
                }, SERVER_TICK);
            });

            socket.on('validMovement', (info: { path: Tile[]; lobbyCode: string; player: FormPlayer}) => {
                let index = 0;
                const MOVE_DELAY = 150;
                const timeout = setInterval(() => {
                    if (index > info.path.length - 2) {
                        clearInterval(timeout);
                        return;
                    }
                    const player = this.classicGameService.gameLobbies[info.lobbyCode].lobby.players.find(
                        (p) => p.name === info.player.name,
                    ); 
                    
                    this.classicGameService.gameLobbies[info.lobbyCode].lobby.game.map.forEach((tile) => {
                        if (tile.position.x === info.path[index].position.x && tile.position.y === info.path[index].position.y  && !tile.visited) {
                            tile.visited = true;
                            
                            if (player) {
                                player.stats.tilesVisitedCount = (player.stats.tilesVisitedCount || 0) + 1; // Fallback to 0 if undefined
                            }
                            
                            const genericTilesCount = this.classicGameService.gameLobbies[info.lobbyCode].lobby.game.map.filter(
                                (t) => t.type === TileTypes.Generic,
                            ).length;
                            this.statisticsService.updateTilesVisitedPercentage(info.lobbyCode, genericTilesCount);
                        }
                    });
                    this.sio.to(info.lobbyCode).emit('movePlayerFromTileToTile', { from: info.path[index], to: info.path[index + 1] });
                    const to = info.path[index + 1];
                    if (to.hasObject && !(to.object?.type===GameItemTypes.StartPoint)) {
                        const player = this.classicGameService.gameLobbies[info.lobbyCode].lobby.players.find(p => p.name === info.player.name);
                        if (player){
                            if (!player.inventory) {
                                player.inventory = [];
                            }
                            if (player.inventory.length >= 2) {
                                this.sio.to(this.playerSocketList[info.lobbyCode][player.name])
                                .emit('chooseItemToDrop', { newItem: to.object, inventory: player.inventory, tile: to });
                            } else {
                                const collectedItem = to.object; 
                                player.inventory.push(collectedItem);
                                to.hasObject = false;
                                to.object = undefined;
                                
                                this.sio.to(info.lobbyCode).emit('playerCollectedItem', {
                                    playerName: player.name,
                                    updatedInventory: player.inventory,
                                    updatedTile: to,
                                    newItem: collectedItem, 
                                });                                
                            }
                        }
                        clearInterval(timeout);
                        return;
                    }

                    index++;
                }, MOVE_DELAY);
            });
            socket.on('dropItem', (info: { tile : Tile, droppedItemId : number, newItem : GameItem, playerName : string, lobbyCode : string}) => {
                const player = this.classicGameService.gameLobbies[info.lobbyCode].lobby.players.find(p => p.name === info.playerName);
                if (!player) return;
                const droppedItemIndex = player.inventory.findIndex(i => i.id === info.droppedItemId);
                if (droppedItemIndex === -1) return;
                
                const [droppedItem] = player.inventory.splice(droppedItemIndex, 1);
                
                player.inventory.push(info.newItem);
                
                info.tile.object = droppedItem;
                info.tile.hasObject = true;
                
                this.sio.to(info.lobbyCode).emit('playerCollectedItem', {
                    playerName : info.playerName,
                    updatedInventory: player.inventory,
                    updatedTile: info.tile,
                    newItem: info.newItem,
                });
            });
            
            socket.on('endTurnEarly', (lobbyCode: string) => {
                if (this.classicGameService.countdowns[lobbyCode].timeLeft) {
                this.classicGameService.countdowns[lobbyCode].timeLeft = 0;
                }
            });

            socket.on('toggleDoor', (lobbyInfo: { lobbyCode: string; tile: Tile }) => {
                const doorCount = this.classicGameService.gameLobbies[lobbyInfo.lobbyCode].lobby.game.map.filter(
                    (t) => t.type === TileTypes.DoorClosed || t.type === TileTypes.DoorOpen,
                ).length;
                const tile = this.classicGameService.gameLobbies[lobbyInfo.lobbyCode].lobby.game.map.find(
                    (t: Tile) => t.position.x === lobbyInfo.tile.position.x && t.position.y === lobbyInfo.tile.position.y,
                );
                this.statisticsService.updatePercentageDoorsUsed(lobbyInfo.lobbyCode, doorCount, tile);
                this.sio.to(lobbyInfo.lobbyCode).emit('doorChange', lobbyInfo.tile);
            });

            socket.on('startBattle', (infos: { lobbyCode: string; initialPlayer: FormPlayer; targetPlayer: FormPlayer }) => {
                this.classicGameService.gameLobbies[infos.lobbyCode].lobby.players.forEach((player) => {
                    if (player.name === infos.initialPlayer.name || player.name === infos.targetPlayer.name) {
                        player.stats.battleCount = (player.stats.battleCount || 0) + 1;
                    }
                });
                this.statisticsService.updatePlayersList(infos.lobbyCode, this.classicGameService.gameLobbies[infos.lobbyCode].lobby.players);
                this.classicGameService.battles[infos.lobbyCode] = { timeLeft: BATTLE_TIME/TICK_RATE };
                const players = this.classicGameService.startBattle(infos.lobbyCode, infos.initialPlayer, infos.targetPlayer);
                this.sio.to(infos.lobbyCode).emit('startBattle', players);
                this.classicGameService.remainingCombatAction[infos.lobbyCode] = { actionNb: 2 };
                this.classicGameService.battleTimeouts[infos.lobbyCode].timeout = setInterval(() => {
                    if (this.classicGameService.battles[infos.lobbyCode].timeLeft >= 0) {
                        this.classicGameService.battles[infos.lobbyCode].timeLeft--;
                        this.sio.to(infos.lobbyCode).emit('battleCountdown', (this.classicGameService.battles[infos.lobbyCode].timeLeft/TICK_RATE) | 0);
                        
                    } else {
                        this.sio.to(infos.lobbyCode).emit('changeCombatTurn');
                    }
                }, SERVER_TICK);
            });

            socket.on('currentEvadeNumber', (info: { lobbyCode: string; evadeNb: number }) => {
                let newTime = info.evadeNb > 0 ? BATTLE_TIME/TICK_RATE : ZERO_EVADE_TIME/TICK_RATE;
                if (!this.classicGameService.battles[info.lobbyCode]){
                    return;
                }
                this.classicGameService.battles[info.lobbyCode].timeLeft = newTime * TICK_RATE;
            });

            socket.on('rollDices', (players: { attacker: FormPlayer; defender: FormPlayer; lobbyCode: string, isDebug: boolean }) => {
                const result = this.calculateDiceRoll(players.attacker, players.defender, players.lobbyCode, players.isDebug);
                let resultStats;
                if (result < 0) {
                    resultStats = 0;
                } else { 
                    resultStats = result;
                }
                this.classicGameService.gameLobbies[players.lobbyCode].lobby.players.forEach((player) => {
                    if (player.name === players.attacker.name) {
                        player.stats.totalDamageDealt = (player.stats.totalDamageDealt ?? 0) + resultStats;
                    }
                    if (player.name === players.defender.name) {
                        player.stats.totalHealthLost = (player.stats.totalHealthLost ?? 0) + resultStats;
                    }
                });
                this.statisticsService.updatePlayersList(players.lobbyCode, this.classicGameService.gameLobbies[players.lobbyCode].lobby.players);
                this.sio.to(players.lobbyCode).emit('damageResult', { damage: result, defender: players.defender });
            });

            socket.on('endCombatTurn', (lobbycode: string) => {
                this.sio.to(lobbycode).emit('changeCombatTurn');
            });

            socket.on('endCombat', (infos: { lobbyCode: string; winner?: FormPlayer }) => {
                if (infos.winner) {
                    this.sio.to(infos.lobbyCode).emit('combatResult', infos.winner.name);
                } else {
                    this.sio.to(infos.lobbyCode).emit('combatResult', '');
                }
                this.classicGameService.endCombat(infos.lobbyCode);
            });

            socket.on('evade', (lobbyCode: string) => {
                const roll = Math.random() < EVADE_CHANCE;
                this.sio.to(lobbyCode).emit('evadeResult', roll);
            });

            socket.on('updatePlayerEvadeStats' , (playerInfo: { lobbyCode: string; player: string }) => {
                const playerName = playerInfo.player;
                this.statisticsService.lobbiesStats.get(playerInfo.lobbyCode).playersList.forEach((p) => {
                    if (p.name === playerName) {
                        p.stats.evadeCount = (p.stats.evadeCount ?? 0) + 1;
                    }
                });
                this.statisticsService.updatePlayersList(playerInfo.lobbyCode, this.statisticsService.lobbiesStats.get(playerInfo.lobbyCode).playersList);
            });
            
            socket.on('gameOverWin', (infos: { lobbyCode: string; winnerName: string }) => {
                this.classicGameService.resetCountdown(infos.lobbyCode);
                this.sio.to(infos.lobbyCode).emit('gameWinner', infos);
                this.statisticsService.stopTimer(infos.lobbyCode);
                this.sio.to(infos.lobbyCode).emit('endGameStats', this.statisticsService.lobbiesStats.get(infos.lobbyCode).globalStats, this.statisticsService.lobbiesStats.get(infos.lobbyCode).playersStats);
            });
            
            socket.on('changePlayerAnimation', (infos: { lobbyCode: string, tile: Tile, animation: string }) => {
                this.sio.to(infos.lobbyCode).emit('changeAnimation', { tile: infos.tile, animation: infos.animation });
            });
            // debug
            socket.on('toggleDebugMode', ({ lobbyCode, isDebugMode }) => {
                this.sio.to(lobbyCode).emit('debugModeToggled', {
                    isDebugMode,
                    message: isDebugMode ? 'Mode debug a commencer' : 'Mode debug est fini',
                });
            });

            socket.on('teleportPlayer', (info: { path: Tile[]; lobbyCode: string }) => {
                this.sio.to(info.lobbyCode).emit('playerTeleported', { from: info.path[0], to: info.path[1] });
            });

            socket.on('sendMessage', ({ lobbyCode, message }) => {
                this.sio.to(lobbyCode).emit('message', message);
            });

            socket.on('accesibilityChanged', (lobbyCode: string) => {
                this.sio.to(lobbyCode).emit('lobbyAccess');
            });

            socket.on('updatePlayerWinStats', (playerInfo: { lobbyCode: string, player: string }) => {
                const playerName = playerInfo.player;
                this.statisticsService.lobbiesStats.get(playerInfo.lobbyCode).playersList.forEach((p) => {
                    if (p.name === playerName) {
                        p.stats.battlesWon = (p.stats.battlesWon ?? 0) + 1;
                    }
                });
                this.statisticsService.updatePlayersList(playerInfo.lobbyCode, this.statisticsService.lobbiesStats.get(playerInfo.lobbyCode).playersList);
            });

            socket.on('updatePlayerLostStats', (playerInfo: { lobbyCode: string, player: string }) => {
                const playerName = playerInfo.player;
                this.statisticsService.lobbiesStats.get(playerInfo.lobbyCode).playersList.forEach((p) => {
                    if (p.name === playerName) {
                        p.stats.defeatCount = (p.stats.defeatCount ?? 0) + 1;
                    }
                });
                this.statisticsService.updatePlayersList(playerInfo.lobbyCode, this.statisticsService.lobbiesStats.get(playerInfo.lobbyCode).playersList);
            });

        });
    }

    private handleLobbyCreation(socket: io.Socket, organisator: FormPlayer, lobbyCode: string) {
        this.lobbies[lobbyCode] = [organisator];
        this.socketAssociatedLobby[socket.id] = lobbyCode;
        this.playerSocketList[lobbyCode] = { [organisator.name]: socket.id };
        this.usedAvatarsByLobby[lobbyCode] = [AVATARS.indexOf(organisator.imageAvatarUrl)];
        socket.join(lobbyCode);

        this.statisticsService.initializeLobbyStats(lobbyCode);
    }

    private async handleDisconnect(socket: io.Socket) {
        // eslint-disable-next-line no-console 
        // Pour nous permettre de savoir si le joueur est deconnecté
        console.log(`Deconnexion de l'utilisateur avec id : ${socket.id}`);
        const lobbyCode = this.socketAssociatedLobby[socket.id];
        if (!lobbyCode) return;
        const players = this.lobbies[lobbyCode];
        const hostPlayer = players[0];
        if (this.classicGameService.gameLobbies[lobbyCode]) {
            let disconnectedPlayer = '';
            for (const player in this.playerSocketList[lobbyCode]) {
                if (this.playerSocketList[lobbyCode][player] === socket.id) {
                    disconnectedPlayer = player;
                    break;
                }
            }
            const DISCONNECTED_PLAYER_OBJECT = this.lobbies[lobbyCode].find((p) => p.name === disconnectedPlayer);
            const lobby = await this.lobbiesService.getLobbyByCode(lobbyCode);
            await this.lobbiesService.kickPlayerFromLobby(lobby, DISCONNECTED_PLAYER_OBJECT);
            this.handleGuestQuit(DISCONNECTED_PLAYER_OBJECT, lobbyCode);
            return;
        }
        
        if (this.playerSocketList[lobbyCode][hostPlayer.name] === socket.id) {
            this.handleHostQuit(lobbyCode);
            this.lobbiesService.deleteLobby(lobbyCode);
            return;
        }
        
        for (const player in this.playerSocketList[lobbyCode]) {
            if (this.playerSocketList[lobbyCode][player] === socket.id) {
                const playerDisconnected = this.lobbies[lobbyCode].find((p) => p.name === player);
                if (playerDisconnected) {
                    const lobby = await this.lobbiesService.getLobbyByCode(lobbyCode);
                    await this.lobbiesService.kickPlayerFromLobby(lobby, playerDisconnected);
                    this.handleGuestQuit(playerDisconnected, lobbyCode);
                    break;
                }
            }
        }
    }

    private handleHostQuit(lobbyCode: string): void {
        if (this.classicGameService.gameLobbies[lobbyCode]) return;
        this.sio.to(lobbyCode).emit('hostQuit', { message: "L'organisateur a quitté la salle, la partie est annulée" });
        const PLAYERS = this.lobbies[lobbyCode];
        for (const player of PLAYERS) {
            if (!player.name.startsWith('JV')) {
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

    private removePlayerFromLobby(socketToKick: string, player: FormPlayer, lobbyCode: string) {
        this.lobbies[lobbyCode] = this.lobbies[lobbyCode].filter((p) => p.name !== player.name);

        const playerAvatarIndex = AVATARS.indexOf(player.imageAvatarUrl);
        this.usedAvatarsByLobby[lobbyCode] = this.usedAvatarsByLobby[lobbyCode].filter((index) => index !== playerAvatarIndex);

        this.sio.to(lobbyCode).emit('avatarListUpdated', this.usedAvatarsByLobby[lobbyCode]);
        this.sio.to(lobbyCode).emit('updatePlayerList', this.lobbies[lobbyCode]);

        if (!player.name.startsWith('JV')) {
            delete this.playerSocketList[lobbyCode][player.name];
            delete this.socketAssociatedLobby[socketToKick];
        }
    }

    private async handleJoinLobby(socket: io.Socket, player: FormPlayer, lobbyCode: string) {
        this.socketAssociatedLobby[socket.id] = lobbyCode;
        this.lobbies[lobbyCode] = this.lobbies[lobbyCode].concat([player]);
        this.playerSocketList[lobbyCode][player.name] = socket.id;
        this.sio.to(lobbyCode).emit('updatePlayerList', this.lobbies[lobbyCode]);
        await this.handleGameUpdate(lobbyCode);
    }

    private async handleGameUpdate(lobbyCode: string) {
        const lobby = await this.lobbiesService.getLobbyByCode(lobbyCode);
        this.sio.to(lobbyCode).emit('updateGame', lobby);
    }

    private async handleVirtualPlayerAdded(socket: io.Socket, lobbyCode: string, players: FormPlayer[]) {
        players.forEach((player: FormPlayer) => {
            if (player.name.startsWith('JV')) {
                const avatarIndex = AVATARS.indexOf(player.imageAvatarUrl);
                const existingIndex = this.usedAvatarsByLobby[lobbyCode].indexOf(avatarIndex);
                if (existingIndex !== -1) this.usedAvatarsByLobby[lobbyCode].splice(existingIndex, 1);
                this.usedAvatarsByLobby[lobbyCode].push(avatarIndex);
                if (!this.lobbies[lobbyCode].some((existingPlayer) => existingPlayer.name === player.name)) this.lobbies[lobbyCode].push(player);
            }
        });
        socket.to(lobbyCode).emit('virtualPlayerAdded', this.usedAvatarsByLobby[lobbyCode]);
        socket.to(lobbyCode).emit('updatePlayerList', this.lobbies[lobbyCode]);
        await this.handleGameUpdate(lobbyCode);
    }

    private async handleKickPlayer(player: FormPlayer, lobbyCode: string) {
        await this.handleGameUpdate(lobbyCode);
        let socketToKick = "";
        if(!player.name.startsWith('JV')) {
            socketToKick = this.playerSocketList[lobbyCode][player.name];
            if (this.sio.sockets.sockets.has(socketToKick)) {
                this.sio.to(socketToKick).emit('kickedFromLobby', { message: 'Vous avez été renvoyé de la salle' });
                this.sio.sockets.sockets.get(socketToKick).leave(lobbyCode);
            }
        }
        this.removePlayerFromLobby(socketToKick, player, lobbyCode);
    }

    private async handleGuestQuit(player: FormPlayer, lobbyCode: string) {
        await this.handleGameUpdate(lobbyCode);
        const socketToKick = this.playerSocketList[lobbyCode][player.name];
        if (this.classicGameService.gameLobbies[lobbyCode]) {
            this.sio.to(lobbyCode).emit('guestLeftGame', {player : player});
            const CURRENT_PLAYER = this.classicGameService.gameLobbies[lobbyCode].lobby.players[this.classicGameService.gameLobbies[lobbyCode].currentPlayerIndex].name;
            const PLAYER_INDEX = this.classicGameService.gameLobbies[lobbyCode].lobby.players.findIndex((p) => p.name === player.name);
            if (
                this.classicGameService.gameLobbies[lobbyCode].currentPlayerIndex !== this.classicGameService.gameLobbies[lobbyCode].lobby.players.length - 1 &&
                PLAYER_INDEX <= this.classicGameService.gameLobbies[lobbyCode].currentPlayerIndex
            )
            this.classicGameService.gameLobbies[lobbyCode].currentPlayerIndex--;
            if (CURRENT_PLAYER === player.name) this.classicGameService.countdowns[lobbyCode].timeLeft = 0;
            this.classicGameService.gameLobbies[lobbyCode].lobby.players = this.classicGameService.gameLobbies[lobbyCode].lobby.players.filter((p) => p.name !== player.name);
            const ONLY_AI_PLAYERS = this.classicGameService.gameLobbies[lobbyCode].lobby.players.every((p) => p.name.startsWith('JV'));
            if (this.sio.sockets.sockets.has(socketToKick)) this.sio.sockets.sockets.get(socketToKick).leave(lobbyCode);
            this.removePlayerFromLobby(socketToKick,player,lobbyCode);
            if (ONLY_AI_PLAYERS || this.classicGameService.gameLobbies[lobbyCode].lobby.players.length <= 1) {
                const lastPlayer = this.classicGameService.gameLobbies[lobbyCode].lobby.players[0];
                const socketIdLastPlayer = this.playerSocketList[lobbyCode][lastPlayer.name];
                if (socketIdLastPlayer) delete this.socketAssociatedLobby[socketIdLastPlayer];
                delete this.lobbies[lobbyCode];
                delete this.usedAvatarsByLobby[lobbyCode];
                delete this.playerSocketList[lobbyCode];
                this.classicGameService.cleanupAfterGameOver(lobbyCode);
                this.lobbiesService.deleteLobby(lobbyCode);
            }
        } else {
            if (this.sio.sockets.sockets.has(socketToKick)) this.sio.sockets.sockets.get(socketToKick).leave(lobbyCode);
            this.removePlayerFromLobby(socketToKick,player,lobbyCode);
        }
    }

    private calculateDiceRoll(attacker: FormPlayer, defender: FormPlayer, lobbyCode: string, isDebug: boolean): number {
        const attackerD4 = attacker.dice4Value;
        const defenderD4 = defender.dice4Value;

        const attackerValue = attackerD4 === 'attack' ? MIN_ATTACK : MAX_ATTACK;
        const defenderValue = defenderD4 === 'attack' ? MAX_ATTACK : MIN_ATTACK;

        const damageRoll = isDebug ? attackerValue : Math.floor(Math.random() * attackerValue) + 1;
        const defenseRoll = isDebug ? 1 : Math.floor(Math.random() * defenderValue) + 1;
        this.sio.to(lobbyCode).emit('diceResults', { damageRoll, defenseRoll });
        const damage = attacker.stats.attack + damageRoll;
        const defense = defender.stats.defense + defenseRoll;

        return damage - defense;
    }
}
