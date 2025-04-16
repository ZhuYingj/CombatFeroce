/* eslint-disable max-lines */ // Impossible de cree deux instances de socket.io

import { EVADE_CHANCE, MAX_ATTACK, MIN_ATTACK, RANDOM_VALUE } from '@app/constants/in-game';
import { SERVER_TICK, TICK_RATE } from '@app/constants/server';
import { ClassicGameService } from '@app/services/classic-game-service/classic-game.service';
import { LobbiesService } from '@app/services/lobbies-services/lobbies.service';
import { StatisticsService } from '@app/services/statistics-service/statistics.service';
import { VirtualPlayerService } from '@app/services/virtual-player-services/virtual-player.service';
import { BATTLE_TIME, VIRTUAL_PLAYER_RESPONSE_TIME, ZERO_EVADE_TIME } from '@common/constants/constants';
import { AVATARS } from '@common/constants/form-player-constants';
import { GameItemTypes } from '@common/enums/game-item-types';
import { GameMode } from '@common/enums/game-mode';
import { SocketEvents } from '@common/enums/socket-event';
import { TileTypes } from '@common/enums/tile-type';
import { FormPlayer } from '@common/interfaces/form-player';
import { GameItem } from '@common/interfaces/game-item';
import { Lobby } from '@common/interfaces/lobby';
import { Tile } from '@common/interfaces/tile';
import * as io from 'socket.io';

const PLAYER_TIME = 1.5;
export class SocketManager {
    private sio: io.Server;
    private lobbiesService: LobbiesService;
    private lobbies: { [code: string]: FormPlayer[] };
    private socketAssociatedLobby: { [socketId: string]: string };
    private usedAvatarsByLobby: { [lobby: string]: number[] };
    private playerSocketList: { [lobby: string]: { [playerName: string]: string } };

    private classicGameService: ClassicGameService;
    private statisticsService: StatisticsService;
    private virtualPlayerLobby: { [code: string]: VirtualPlayerService };

    constructor(sio: io.Server, lobbiesService: LobbiesService, classicGameService: ClassicGameService) {
        this.sio = sio;
        this.lobbies = {};
        this.playerSocketList = {};
        this.usedAvatarsByLobby = {};
        this.socketAssociatedLobby = {};
        this.lobbiesService = lobbiesService;

        this.classicGameService = classicGameService;
        this.statisticsService = new StatisticsService();
        this.virtualPlayerLobby = {};
    }

    handleSockets(): void {
        this.sio.on(SocketEvents.Connection, (socket) => {
            socket.on(SocketEvents.Disconnect, () => {
                this.handleDisconnect(socket);
            });
            socket.on(SocketEvents.CreateLobby, ({ organisator, lobbyCode }) => {
                this.handleLobbyCreation(socket, organisator, lobbyCode);
            });
            socket.on(SocketEvents.VirtualPlayerAdded, ({ lobbyCode, players }) => {
                this.handleVirtualPlayerAdded(socket, lobbyCode, players);
            });
            socket.on(SocketEvents.JoinLobbyTemporary, (lobbyCode) => {
                socket.join(lobbyCode);
                this.sio.to(socket.id).emit(SocketEvents.AvatarListUpdated, this.usedAvatarsByLobby[lobbyCode]);
            });

            socket.on(SocketEvents.LeaveTemporaryLobby, ({ lobbyCode, selectedAvatar }) => {
                socket.leave(lobbyCode);
                if (selectedAvatar !== undefined) {
                    if (this.usedAvatarsByLobby[lobbyCode])
                        this.usedAvatarsByLobby[lobbyCode] = this.usedAvatarsByLobby[lobbyCode].filter((avatar) => avatar !== selectedAvatar);
                }
                this.sio.to(lobbyCode).emit(SocketEvents.AvatarListUpdated, this.usedAvatarsByLobby[lobbyCode]);
            });

            socket.on(SocketEvents.SelectAvatar, ({ index, lobbyCode, oldIndex }) => {
                if (!this.usedAvatarsByLobby[lobbyCode]?.includes(index)) this.usedAvatarsByLobby[lobbyCode].push(index);
                if (oldIndex !== undefined)
                    this.usedAvatarsByLobby[lobbyCode] = this.usedAvatarsByLobby[lobbyCode].filter((avatar) => avatar !== oldIndex);
                socket.to(lobbyCode).emit(SocketEvents.AvatarListUpdated, this.usedAvatarsByLobby[lobbyCode]);
            });

            socket.on(SocketEvents.JoinLobby, async ({ player, lobbyCode }) => {
                await this.handleJoinLobby(socket, player, lobbyCode);
            });

            socket.on(SocketEvents.HostQuit, (lobbyCode: string) => {
                this.handleHostQuit(lobbyCode);
            });

            socket.on(SocketEvents.GuestLeaveLobby, async ({ player, lobbyCode }) => {
                await this.handleGuestQuit(player, lobbyCode);
            });

            socket.on(SocketEvents.KickPlayer, async ({ player, lobbyCode }) => {
                await this.handleKickPlayer(player, lobbyCode);
            });

            socket.on(SocketEvents.AiTypeChanged, ({ lobbyCode, player }) => {
                const playerIndex = this.lobbies[lobbyCode].findIndex((p) => p.name === player.name);
                if (playerIndex !== -1) {
                    this.lobbies[lobbyCode][playerIndex].type = player.type;
                    this.sio.to(lobbyCode).emit(SocketEvents.AiTypeChanged, this.lobbies[lobbyCode][playerIndex]);
                }
            });

            socket.on(SocketEvents.HostStartsGame, (lobby: Lobby) => {
                this.sio.to(lobby.code).emit(SocketEvents.NavigateToPlayScreen);
            });
            // classic game
            socket.on(SocketEvents.GetPlayerOrder, (lobby: Lobby) => {
                lobby.players?.sort((a, b) => b.stats.speed - a.stats.speed || Math.random() - RANDOM_VALUE);
                this.sio.to(lobby.code).emit(SocketEvents.InitializePlayerOrder, lobby);
                this.classicGameService.gameLobbies[lobby.code] = { lobby, currentPlayerIndex: 0 };
                this.virtualPlayerLobby[lobby.code] = new VirtualPlayerService(this.sio, this.classicGameService, lobby.code);
                if (lobby.game.mode === GameMode.Ctf) {
                    const randomArray = this.shufflePlayers([...lobby.players]);
                    const blueTeam = randomArray.slice(0, randomArray.length / 2);
                    const redTeam = randomArray.slice(randomArray.length / 2, randomArray.length);
                    this.sio.to(lobby.code).emit(SocketEvents.InitializeTeams, { blueTeam, redTeam });
                    this.virtualPlayerLobby[lobby.code].redTeam = redTeam;
                    this.virtualPlayerLobby[lobby.code].blueTeam = redTeam;
                }
            });

            socket.on(SocketEvents.CountdownStart, (lobbyCode: string) => {
                this.statisticsService.startTimer(lobbyCode);
                this.statisticsService.incrementTurns(lobbyCode);
                this.statisticsService.updatePlayersList(lobbyCode, this.classicGameService.gameLobbies[lobbyCode].lobby.players);

                this.classicGameService.initializeLobbyTurns(lobbyCode);
                let aiTurn = false;
                this.classicGameService.countdowns[lobbyCode].timeout = setInterval(() => {
                    if (this.classicGameService.countdowns[lobbyCode].timeLeft >= 0) {
                        const players = this.classicGameService.gameLobbies[lobbyCode]?.lobby.players;
                        const currentIndex = this.classicGameService.gameLobbies[lobbyCode]?.currentPlayerIndex;
                        const CURRENT_PLAYER = players?.[currentIndex];

                        if (!this.classicGameService.battles[lobbyCode]) {
                            this.classicGameService.countdowns[lobbyCode].timeLeft--;
                            this.sio
                                .to(lobbyCode)
                                .emit(SocketEvents.UpdateCountdown, (this.classicGameService.countdowns[lobbyCode].timeLeft / TICK_RATE) | 0);
                        }

                        if (CURRENT_PLAYER && CURRENT_PLAYER.name.startsWith('JV') && !aiTurn) {
                            aiTurn = true;
                            CURRENT_PLAYER.stats.movement = CURRENT_PLAYER.stats.speed;
                            this.virtualPlayerLobby[lobbyCode].simulateTurn(CURRENT_PLAYER);
                            if (!this.virtualPlayerLobby[lobbyCode].inCombat)
                                setTimeout(() => {
                                    if (this.classicGameService.countdowns[lobbyCode]) this.classicGameService.countdowns[lobbyCode].timeLeft = 0;
                                }, VIRTUAL_PLAYER_RESPONSE_TIME * PLAYER_TIME);
                        }
                    } else {
                        const nextTurnIndex = this.classicGameService.resetCountdown(lobbyCode);
                        this.statisticsService.incrementTurns(lobbyCode);
                        this.sio
                            .to(lobbyCode)
                            .emit(SocketEvents.ChangeTurn, this.classicGameService.gameLobbies[lobbyCode].lobby.players[nextTurnIndex]);
                        aiTurn = false;
                    }
                }, SERVER_TICK);
            });

            socket.on(SocketEvents.ValidMovement, (info: { path: Tile[]; lobbyCode: string; player: FormPlayer }) => {
                let index = 0;
                const MOVE_DELAY = 150;
                const timeout = setInterval(() => {
                    if (index > info.path.length - 2) {
                        clearInterval(timeout);
                        return;
                    }
                    const player = this.classicGameService.gameLobbies[info.lobbyCode].lobby.players.find((p) => p.name === info.player.name);
                    player.inventory = info.player.inventory;

                    this.classicGameService.gameLobbies[info.lobbyCode].lobby.game.map.forEach((tile) => {
                        if (tile.position.x === info.path[index].position.x && tile.position.y === info.path[index].position.y && !tile.visited) {
                            tile.visited = true;

                            if (player) {
                                player.stats.tilesVisitedCount = (player.stats.tilesVisitedCount || 0) + 1;
                            }

                            const genericTilesCount = this.classicGameService.gameLobbies[info.lobbyCode].lobby.game.map.filter(
                                (t) => t.type === TileTypes.Generic,
                            ).length;
                            this.statisticsService.updateTilesVisitedPercentage(info.lobbyCode, genericTilesCount);
                        }
                    });

                    this.sio.to(info.lobbyCode).emit(SocketEvents.MovePlayerFromTileToTile, { from: info.path[index], to: info.path[index + 1] });
                    const to = info.path[index + 1];
                    if (to.hasObject && !(to.object?.type === GameItemTypes.StartPoint)) {
                        if (player) {
                            if (!player.inventory) {
                                player.inventory = [];
                            }
                            if (player.inventory.length >= 2) {
                                this.sio
                                    .to(this.playerSocketList[info.lobbyCode][player.name])
                                    .emit(SocketEvents.ChooseItemToDrop, { newItem: to.object, inventory: player.inventory, tile: to });
                            } else {
                                const collectedItem = to.object;
                                player.inventory.push(collectedItem);
                                to.hasObject = false;
                                to.object = undefined;

                                this.sio.to(info.lobbyCode).emit(SocketEvents.PlayerCollectedItem, {
                                    playerName: player.name,
                                    updatedInventory: player.inventory,
                                    updatedTile: to,
                                    newItem: collectedItem,
                                });
                                // update lobby
                                const tile = this.classicGameService.gameLobbies[info.lobbyCode].lobby.game.map.find((t) => t.id === to.id);
                                tile.hasObject = false;
                                delete tile.object;
                            }
                        }
                        clearInterval(timeout);
                        return;
                    }
                    index++;
                }, MOVE_DELAY);
                // update lobby
                const tileStart = this.classicGameService.gameLobbies[info.lobbyCode].lobby.game.map.find((t) => t.id === info.path[0].id);
                delete tileStart.player;
                const tileEnd = this.classicGameService.gameLobbies[info.lobbyCode].lobby.game.map.find(
                    (t) => t.id === info.path[info.path.length - 1].id,
                );
                tileEnd.player = info.player;
            });
            socket.on(
                SocketEvents.DropItem,
                (info: { tile: Tile; droppedItemId: number; newItem: GameItem; playerName: string; lobbyCode: string }) => {
                    const player = this.classicGameService.gameLobbies[info.lobbyCode].lobby.players.find((p) => p.name === info.playerName);
                    if (!player) return;
                    const droppedItemIndex = player.inventory.findIndex((i) => i.id === info.droppedItemId);
                    if (droppedItemIndex === -1) return;
                    const [droppedItem] = player.inventory.splice(droppedItemIndex, 1);
                    player.inventory.push(info.newItem);

                    info.tile.object = droppedItem;
                    info.tile.hasObject = true;

                    this.sio.to(info.lobbyCode).emit(SocketEvents.PlayerCollectedItem, {
                        playerName: info.playerName,
                        updatedInventory: player.inventory,
                        updatedTile: info.tile,
                        newItem: info.newItem,
                    });
                    // update lobby
                    const tile = this.classicGameService.gameLobbies[info.lobbyCode].lobby.game.map.find((t) => t.id === info.tile.id);
                    tile.object = droppedItem;
                },
            );

            socket.on(SocketEvents.EndTurnEarly, (lobbyCode: string) => {
                if (this.classicGameService.countdowns[lobbyCode].timeLeft) {
                    this.classicGameService.countdowns[lobbyCode].timeLeft = 0;
                }
            });

            socket.on(SocketEvents.ToggleDoor, (lobbyInfo: { lobbyCode: string; tile: Tile }) => {
                const doorCount = this.classicGameService.gameLobbies[lobbyInfo.lobbyCode].lobby.game.map.filter(
                    (t) => t.type === TileTypes.DoorClosed || t.type === TileTypes.DoorOpen,
                ).length;
                const tile = this.classicGameService.gameLobbies[lobbyInfo.lobbyCode].lobby.game.map.find((t) => t.id === lobbyInfo.tile.id);
                tile.type = tile.type === TileTypes.DoorClosed ? TileTypes.DoorOpen : TileTypes.DoorClosed;
                this.statisticsService.updatePercentageDoorsUsed(lobbyInfo.lobbyCode, doorCount, tile);
                this.sio.to(lobbyInfo.lobbyCode).emit(SocketEvents.DoorChange, lobbyInfo.tile);
            });

            socket.on(SocketEvents.StartBattle, (infos: { lobbyCode: string; initialPlayer: FormPlayer; targetPlayer: FormPlayer }) => {
                this.classicGameService.gameLobbies[infos.lobbyCode].lobby.players.forEach((player) => {
                    if (player.name === infos.initialPlayer.name || player.name === infos.targetPlayer.name) {
                        player.stats.battleCount = (player.stats.battleCount || 0) + 1;
                    }
                });
                this.statisticsService.updatePlayersList(infos.lobbyCode, this.classicGameService.gameLobbies[infos.lobbyCode].lobby.players);
                this.classicGameService.battles[infos.lobbyCode] = { timeLeft: BATTLE_TIME / TICK_RATE };
                const players = this.classicGameService.startBattle(infos.lobbyCode, infos.initialPlayer, infos.targetPlayer);
                if (infos.targetPlayer.name.startsWith('JV')) {
                    const defaultPlayersOrder = [infos.initialPlayer, infos.targetPlayer];
                    this.sio.to(infos.lobbyCode).emit(SocketEvents.StartBattle, defaultPlayersOrder);
                } else {
                    this.sio.to(infos.lobbyCode).emit(SocketEvents.StartBattle, players);
                }
                this.classicGameService.remainingCombatAction[infos.lobbyCode] = { actionNb: 2 };
                // ai
                const vPlayer = players.find((p) => p.type);
                if (vPlayer) {
                    this.virtualPlayerLobby[infos.lobbyCode].currentActivePlayer = players[0];
                    this.virtualPlayerLobby[infos.lobbyCode].inCombatPlayers = players;
                    this.virtualPlayerLobby[infos.lobbyCode].inCombat = true;
                    vPlayer.evadeRemaining = 2;
                }
                this.classicGameService.battleTimeouts[infos.lobbyCode].timeout = setInterval(() => {
                    /* eslint-disable no-bitwise */
                    if (this.classicGameService.battles[infos.lobbyCode].timeLeft >= 0) {
                        this.classicGameService.battles[infos.lobbyCode].timeLeft--;
                        this.sio
                            .to(infos.lobbyCode)
                            .emit(SocketEvents.BattleCountdown, (this.classicGameService.battles[infos.lobbyCode].timeLeft / TICK_RATE) | 0);
                        if (
                            this.virtualPlayerLobby[infos.lobbyCode].currentActivePlayer &&
                            this.virtualPlayerLobby[infos.lobbyCode].currentActivePlayer.type &&
                            !this.virtualPlayerLobby[infos.lobbyCode].aiTurn
                        ) {
                            this.virtualPlayerLobby[infos.lobbyCode].simulateTurn(infos.targetPlayer);
                        }
                    } else {
                        this.sio.to(infos.lobbyCode).emit(SocketEvents.ChangeCombatTurn);
                    }
                    /* eslint-enable no-bitwise */
                }, SERVER_TICK);
            });

            socket.on(SocketEvents.CurrentEvadeNumber, (info: { lobbyCode: string; evadeNb: number }) => {
                const newTime = info.evadeNb > 0 ? BATTLE_TIME / TICK_RATE : ZERO_EVADE_TIME / TICK_RATE;
                if (!this.classicGameService.battles[info.lobbyCode]) {
                    return;
                }
                this.classicGameService.battles[info.lobbyCode].timeLeft = newTime * TICK_RATE;
            });

            socket.on(SocketEvents.RollDices, (players: { attacker: FormPlayer; defender: FormPlayer; lobbyCode: string; isDebug: boolean }) => {
                const result = this.calculateDiceRoll(players.attacker, players.defender, players.lobbyCode, players.isDebug);
                const resultStats = result < 0 ? 0 : result;
                this.classicGameService.gameLobbies[players.lobbyCode].lobby.players.forEach((player) => {
                    if (player.name === players.attacker.name) {
                        player.stats.totalDamageDealt = (player.stats.totalDamageDealt ?? 0) + resultStats;
                    }
                    if (player.name === players.defender.name) {
                        player.stats.totalHealthLost = (player.stats.totalHealthLost ?? 0) + resultStats;
                    }
                });
                this.statisticsService.updatePlayersList(players.lobbyCode, this.classicGameService.gameLobbies[players.lobbyCode].lobby.players);

                // ai
                const aiPlayer = this.virtualPlayerLobby[players.lobbyCode].inCombatPlayers.find((player) => player.type);
                if (aiPlayer) {
                    if (result > 0) aiPlayer.stats.health -= result;
                    if (aiPlayer.stats.health <= 0) {
                        this.virtualPlayerLobby[players.lobbyCode].inCombat = false;
                        this.virtualPlayerLobby[players.lobbyCode].aiTurn = false;
                        this.sio.to(players.lobbyCode).emit(SocketEvents.CombatResult, players.attacker.name);
                        this.virtualPlayerLobby[players.lobbyCode].handleAiLostCombat();
                    }
                }
                this.sio
                    .to(players.lobbyCode)
                    .emit(SocketEvents.DamageResult, { damage: result, defender: players.defender, attacker: players.attacker });
            });

            socket.on(SocketEvents.EndCombatTurn, (lobbycode: string) => {
                if (this.virtualPlayerLobby[lobbycode].inCombatPlayers && this.virtualPlayerLobby[lobbycode].currentActivePlayer) {
                    this.virtualPlayerLobby[lobbycode].currentActivePlayer =
                        this.virtualPlayerLobby[lobbycode].currentActivePlayer.name === this.virtualPlayerLobby[lobbycode].inCombatPlayers[0].name
                            ? this.virtualPlayerLobby[lobbycode].inCombatPlayers[1]
                            : this.virtualPlayerLobby[lobbycode].inCombatPlayers[0];
                }
                this.sio.to(lobbycode).emit(SocketEvents.ChangeCombatTurn);
            });

            socket.on(SocketEvents.EndCombat, (infos: { lobbyCode: string; winner?: FormPlayer; loser?: FormPlayer }) => {
                if (infos.loser) {
                    const player = this.classicGameService.gameLobbies[infos.lobbyCode].lobby.players.find((p) => p.name === infos.loser.name);
                    if (player) player.inventory = [];
                    const lobbyPlayer = this.virtualPlayerLobby[infos.lobbyCode].lobby.players.find((p) => p.name === infos.loser.name);
                    if (lobbyPlayer) lobbyPlayer.inventory = [];
                }
                this.sio.to(infos.lobbyCode).emit(SocketEvents.CombatResult, infos.winner ? infos.winner.name : '');
                this.classicGameService.endCombat(infos.lobbyCode);
                if (this.virtualPlayerLobby[infos.lobbyCode].inCombatPlayers?.some((p) => p.type)) {
                    this.virtualPlayerLobby[infos.lobbyCode].inCombat = false;
                    this.virtualPlayerLobby[infos.lobbyCode].aiTurn = false;
                    if (infos.loser) {
                        for (const player of this.classicGameService.gameLobbies[infos.lobbyCode].lobby.players) {
                            player.stats.health = player.stats.maxHealth;
                            if (player.type) player.actionsRemaining = 2;
                        }
                    }
                }
            });

            socket.on(SocketEvents.UpdatedInventory, (infos: { updatedTiles: Tile[]; player: FormPlayer; lobbyCode: string }) => {
                this.sio.to(infos.lobbyCode).emit(SocketEvents.UpdatedInventory, {
                    updatedTiles: infos.updatedTiles,
                    player: infos.player,
                });
                // update lobby
                for (const tile of infos.updatedTiles) {
                    const mapTile = this.classicGameService.gameLobbies[infos.lobbyCode].lobby.game.map.find((t) => t.id === tile.id);
                    mapTile.hasObject = tile.hasObject;
                    if (mapTile.object && !tile.object) delete mapTile.object;
                    else if (tile.object) mapTile.object = tile.object;
                }
                this.classicGameService.gameLobbies[infos.lobbyCode].lobby.players.find((p) => p.name === infos.player.name).inventory =
                    infos.player.inventory;
            });

            socket.on(SocketEvents.Evade, (lobbyCode: string) => {
                const roll = Math.random() < EVADE_CHANCE;
                this.sio.to(lobbyCode).emit(SocketEvents.EvadeResult, roll);
            });

            socket.on(SocketEvents.UpdatePlayerEvadeStats, (playerInfo: { lobbyCode: string; player: string }) => {
                const playerName = playerInfo.player;
                this.statisticsService.lobbiesStats.get(playerInfo.lobbyCode).playersList.forEach((p) => {
                    if (p.name === playerName) {
                        p.stats.evadeCount = (p.stats.evadeCount ?? 0) + 1;
                    }
                });
                this.statisticsService.updatePlayersList(
                    playerInfo.lobbyCode,
                    this.statisticsService.lobbiesStats.get(playerInfo.lobbyCode).playersList,
                );
            });

            socket.on(SocketEvents.UpdateglobalFlagStats, (playerInfo: { lobbyCode: string; player: string }) => {
                const playerName = playerInfo.player;
                this.statisticsService.lobbiesStats.get(playerInfo.lobbyCode).playersList.forEach((p) => {
                    if (p.name === playerName) {
                        this.statisticsService.updateNumberOfPlayersWithFlag(playerInfo.lobbyCode, playerName);
                    }
                });
            });

            socket.on(SocketEvents.UpdatePlayerItemsPicked, (playerInfo: { lobbyCode: string; player: string }) => {
                const playerName = playerInfo.player;
                this.statisticsService.lobbiesStats.get(playerInfo.lobbyCode).playersList.forEach((p) => {
                    if (p.name === playerName) {
                        p.stats.totalItemsPicked = (p.stats.totalItemsPicked ?? 0) + 1;
                    }
                });
                this.statisticsService.updatePlayersList(
                    playerInfo.lobbyCode,
                    this.statisticsService.lobbiesStats.get(playerInfo.lobbyCode).playersList,
                );
            });

            socket.on(SocketEvents.GameOverWin, (infos: { lobbyCode: string; winnerName: string; winningTeam?: string }) => {
                this.classicGameService.resetCountdown(infos.lobbyCode);
                this.sio.to(infos.lobbyCode).emit(SocketEvents.GameWinner, infos);
                this.statisticsService.stopTimer(infos.lobbyCode);
                this.sio
                    .to(infos.lobbyCode)
                    .emit(
                        SocketEvents.EndGameStats,
                        this.statisticsService.lobbiesStats.get(infos.lobbyCode).globalStats,
                        this.statisticsService.lobbiesStats.get(infos.lobbyCode).playersStats,
                    );
            });

            socket.on(SocketEvents.ChangePlayerAnimation, (infos: { lobbyCode: string; tile: Tile; animation: string }) => {
                this.sio.to(infos.lobbyCode).emit(SocketEvents.ChangeAnimation, { tile: infos.tile, animation: infos.animation });
            });
            // debug
            socket.on(SocketEvents.ToggleDebugMode, ({ lobbyCode, isDebugMode }) => {
                this.sio.to(lobbyCode).emit(SocketEvents.DebugModeToggled, {
                    isDebugMode,
                    message: isDebugMode ? 'Mode debug a commencer' : 'Mode debug est fini',
                });
            });

            socket.on(SocketEvents.TeleportPlayer, (info: { path: Tile[]; lobbyCode: string }) => {
                const tileStart = this.classicGameService.gameLobbies[info.lobbyCode].lobby.game.map.find((t) => t.id === info.path[0].id);
                const tileEnd = this.classicGameService.gameLobbies[info.lobbyCode].lobby.game.map.find((t) => t.id === info.path[1].id);
                tileEnd.player = tileStart.player;
                tileStart.player = undefined;
                this.sio.to(info.lobbyCode).emit(SocketEvents.PlayerTeleported, { from: info.path[0], to: info.path[1] });
            });

            socket.on(SocketEvents.SendMessage, ({ lobbyCode, message }) => {
                this.sio.to(lobbyCode).emit(SocketEvents.Message, message);
            });

            socket.on(SocketEvents.AccesibilityChanged, (lobbyCode: string) => {
                this.sio.to(lobbyCode).emit(SocketEvents.LobbyAccess);
            });

            socket.on(SocketEvents.UpdatePlayerWinStats, (playerInfo: { lobbyCode: string; player: string }) => {
                const playerName = playerInfo.player;
                this.statisticsService.lobbiesStats.get(playerInfo.lobbyCode).playersList.forEach((p) => {
                    if (p.name === playerName) {
                        p.stats.battlesWon = (p.stats.battlesWon ?? 0) + 1;
                    }
                });
                this.statisticsService.updatePlayersList(
                    playerInfo.lobbyCode,
                    this.statisticsService.lobbiesStats.get(playerInfo.lobbyCode).playersList,
                );
            });

            socket.on(SocketEvents.UpdatePlayerLostStats, (playerInfo: { lobbyCode: string; player: string }) => {
                const playerName = playerInfo.player;
                this.statisticsService.lobbiesStats.get(playerInfo.lobbyCode).playersList.forEach((p) => {
                    if (p.name === playerName) {
                        p.stats.defeatCount = (p.stats.defeatCount ?? 0) + 1;
                    }
                });
                this.statisticsService.updatePlayersList(
                    playerInfo.lobbyCode,
                    this.statisticsService.lobbiesStats.get(playerInfo.lobbyCode).playersList,
                );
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
        // Pour nous permettre de savoir si le joueur est deconnecté
        // eslint-disable-next-line no-console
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
        this.sio.to(lobbyCode).emit(SocketEvents.HostQuit, { message: "L'organisateur a quitté la salle, la partie est annulée" });
        const PLAYERS = this.lobbies[lobbyCode];
        for (const player of PLAYERS) {
            if (!player.type) {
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

        this.sio.to(lobbyCode).emit(SocketEvents.AvatarListUpdated, this.usedAvatarsByLobby[lobbyCode]);
        this.sio.to(lobbyCode).emit(SocketEvents.UpdatePlayerList, this.lobbies[lobbyCode]);

        if (!player.name.startsWith('JV')) {
            delete this.playerSocketList[lobbyCode][player.name];
            delete this.socketAssociatedLobby[socketToKick];
        }
    }

    private async handleJoinLobby(socket: io.Socket, player: FormPlayer, lobbyCode: string) {
        this.socketAssociatedLobby[socket.id] = lobbyCode;
        this.lobbies[lobbyCode] = this.lobbies[lobbyCode].concat([player]);
        this.playerSocketList[lobbyCode][player.name] = socket.id;
        this.sio.to(lobbyCode).emit(SocketEvents.UpdatePlayerList, this.lobbies[lobbyCode]);
        await this.handleGameUpdate(lobbyCode);
    }

    private async handleGameUpdate(lobbyCode: string) {
        const lobby = await this.lobbiesService.getLobbyByCode(lobbyCode);
        this.sio.to(lobbyCode).emit(SocketEvents.UpdateGame, lobby);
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
        socket.to(lobbyCode).emit(SocketEvents.VirtualPlayerAdded, this.usedAvatarsByLobby[lobbyCode]);
        socket.to(lobbyCode).emit(SocketEvents.UpdatePlayerList, this.lobbies[lobbyCode]);
        await this.handleGameUpdate(lobbyCode);
    }

    private async handleKickPlayer(player: FormPlayer, lobbyCode: string) {
        await this.handleGameUpdate(lobbyCode);
        let socketToKick = '';
        if (!player.name.startsWith('JV')) {
            socketToKick = this.playerSocketList[lobbyCode][player.name];
            if (this.sio.sockets.sockets.has(socketToKick)) {
                this.sio.to(socketToKick).emit(SocketEvents.KickedFromLobby, { message: 'Vous avez été renvoyé de la salle' });
                this.sio.sockets.sockets.get(socketToKick).leave(lobbyCode);
            }
        }
        this.removePlayerFromLobby(socketToKick, player, lobbyCode);
    }

    private async handleGuestQuit(player: FormPlayer, lobbyCode: string) {
        await this.handleGameUpdate(lobbyCode);
        const socketToKick = this.playerSocketList[lobbyCode][player.name];
        if (this.classicGameService.gameLobbies[lobbyCode]) {
            this.sio.to(lobbyCode).emit(SocketEvents.GuestLeftGame, { player });
            const CURRENT_PLAYER =
                this.classicGameService.gameLobbies[lobbyCode].lobby.players[this.classicGameService.gameLobbies[lobbyCode].currentPlayerIndex].name;
            const PLAYER_INDEX = this.classicGameService.gameLobbies[lobbyCode].lobby.players.findIndex((p) => p.name === player.name);
            if (
                this.classicGameService.gameLobbies[lobbyCode].currentPlayerIndex !==
                    this.classicGameService.gameLobbies[lobbyCode].lobby.players.length - 1 &&
                PLAYER_INDEX <= this.classicGameService.gameLobbies[lobbyCode].currentPlayerIndex
            )
                this.classicGameService.gameLobbies[lobbyCode].currentPlayerIndex--;
            if (CURRENT_PLAYER === player.name) this.classicGameService.countdowns[lobbyCode].timeLeft = 0;
            this.classicGameService.gameLobbies[lobbyCode].lobby.players = this.classicGameService.gameLobbies[lobbyCode].lobby.players.filter(
                (p) => p.name !== player.name,
            );
            const ONLY_AI_PLAYERS = this.classicGameService.gameLobbies[lobbyCode].lobby.players.every((p) => p.name.startsWith('JV'));
            if (this.sio.sockets.sockets.has(socketToKick)) this.sio.sockets.sockets.get(socketToKick).leave(lobbyCode);
            this.removePlayerFromLobby(socketToKick, player, lobbyCode);
            if (ONLY_AI_PLAYERS || this.classicGameService.gameLobbies[lobbyCode].lobby.players.length <= 1) {
                const lastPlayer = this.classicGameService.gameLobbies[lobbyCode].lobby.players[0];
                const socketIdLastPlayer = this.playerSocketList[lobbyCode][lastPlayer.name];
                if (socketIdLastPlayer) delete this.socketAssociatedLobby[socketIdLastPlayer];
                delete this.lobbies[lobbyCode];
                delete this.usedAvatarsByLobby[lobbyCode];
                delete this.playerSocketList[lobbyCode];
                this.virtualPlayerLobby[lobbyCode].aiTurn = false;
                this.virtualPlayerLobby[lobbyCode].inCombat = false;
                this.virtualPlayerLobby[lobbyCode].currentActivePlayer = undefined;
                this.virtualPlayerLobby[lobbyCode].inCombatPlayers = [];
                this.classicGameService.cleanupAfterGameOver(lobbyCode);
                this.lobbiesService.deleteLobby(lobbyCode);
            }
        } else {
            if (this.sio.sockets.sockets.has(socketToKick)) this.sio.sockets.sockets.get(socketToKick).leave(lobbyCode);
            this.removePlayerFromLobby(socketToKick, player, lobbyCode);
        }
    }

    private calculateDiceRoll(attacker: FormPlayer, defender: FormPlayer, lobbyCode: string, isDebug: boolean): number {
        const attackerD4 = attacker.dice4Value;
        const defenderD4 = defender.dice4Value;

        const attackerValue = attackerD4 === 'attack' ? MIN_ATTACK : MAX_ATTACK;
        const defenderValue = defenderD4 === 'attack' ? MAX_ATTACK : MIN_ATTACK;

        const damageRoll = isDebug ? attackerValue : Math.floor(Math.random() * attackerValue) + 1;
        const defenseRoll = isDebug ? 1 : Math.floor(Math.random() * defenderValue) + 1;
        this.sio.to(lobbyCode).emit(SocketEvents.DiceResults, { damageRoll, defenseRoll, attacker, defender });
        const damage = attacker.stats.attack + damageRoll;
        const defense = defender.stats.defense + defenseRoll;

        return damage - defense;
    }

    private shufflePlayers(players: FormPlayer[]): FormPlayer[] {
        let i;
        let j: number;
        let tmp: FormPlayer;
        for (i = players.length - 1; i > 0; i--) {
            j = Math.floor(Math.random() * (i + 1));
            tmp = players[i];
            players[i] = players[j];
            players[j] = tmp;
        }
        return players;
    }
}
