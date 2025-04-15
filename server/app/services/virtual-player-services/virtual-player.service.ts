import { EVADE_CHANCE, MAX_ATTACK, MIN_ATTACK } from "@app/constants/in-game";
import { SERVER_TICK, TICK_RATE } from "@app/constants/server";
import { ANIMATION_ATTACK_DELAY, ATTACK_DELAY } from "@app/constants/virtual-player";
import { BATTLE_TIME, VIRTUAL_PLAYER_RESPONSE_TIME } from "@common/constants/constants";
import { AiType } from "@common/enums/form-player-enum";
import { GameItemTypes } from "@common/enums/game-item-types";
import { GameMode } from "@common/enums/game-mode";
import { SocketEvents } from "@common/enums/socket-event";
import { TileTypes } from "@common/enums/tile-type";
import { FormPlayer } from "@common/interfaces/form-player";
import { getItemPriority } from "@common/interfaces/game-item";
import { Lobby } from "@common/interfaces/lobby";
import { getCostTile, Tile } from "@common/interfaces/tile";
import * as io from 'socket.io';
import { ClassicGameService } from "../classic-game-service/classic-game.service";

export class VirtualPlayerService {
    inCombatPlayers: FormPlayer[] = [];
    currentActivePlayer: FormPlayer;
    aiTurn: boolean = false;
    inCombat: boolean = false;
    isMyTurn: boolean = false;
    redTeam: FormPlayer[] = [];
    blueTeam: FormPlayer[] = [];
    private sio: io.Server;
    private classicGameService: ClassicGameService;
    private lobbyCode: string;
    private lobby: Lobby;
    private gameMode: GameMode | '';
    private remainingMoves: number = 0;
    private remainingActions: number = 1;
    //private statisticsService: StatisticsService;

    constructor(sio: io.Server, classicGameService: ClassicGameService, code: string) {
        this.sio = sio;
        this.classicGameService = classicGameService;
        this.lobbyCode = code;
        this.lobby = this.classicGameService.gameLobbies[code].lobby;
        this.gameMode = this.lobby.game.mode;
        //this.statisticsService = new StatisticsService();
    }

    simulateTurn(initialPlayer: FormPlayer) {
        this.remainingMoves = initialPlayer.stats.movement ?? 0;
        this.remainingActions = 1;
        // const p = this.lobby.game.map.find(t=>t.player?.name === initialPlayer.name).player;
        // console.log(p);
        // for(const player of this.lobby.players) {
        //     //console.log(this.lobby.game.map.find(t=>t.player?.name === player.name).player);
        //     console.log(player);
        // }

        //         JV Aggressive:
        // ownTurn
        // if virtualPLayer.type === 'agressive'
        // 	if mode ctf and opponent with flag
        // 		move towards opponent with flag
        // 	else
        // 		else if in combat
        // 			always atk
        // 		else if Opponent in sight and action remaining
        // 			go and atk
        // 		else if atk item in sight and no Opponent in sight
        // 			pick it up
        // 		else move towards closest Opponent player

        // else (defensive)
        // 	if mode ctf and opponent with flag
        // 		go to its startpoint (or closest tile to it)
        // 	else
        // 		else if in combat and hp--
        // 			evade
        // 		else if defense item in sight
        // 			pick it up
        // 		else move towards defense item


        if (!this.inCombat) {
            const timeout = setTimeout(async() => {
                if (this.lobby && initialPlayer.type) {
                    //console.log("before loop = ", this.remainingMoves, this.remainingActions);
                    let condition = true;
                    do {
                        //console.log("remainingMoves = " + this.remainingMoves);
                        const path = this.pathToTake(initialPlayer);
                        //console.log("after path", path);
                        condition = path.length > 0;
                        if (condition)
                            await this.sendValidMovements(path);
                        //console.log("before action = ", this.remainingActions, path.length);
                        if(this.remainingActions > 0)
                            this.action(initialPlayer);
                        if (this.verifyAndSendWinner(initialPlayer))
                            break;
                        //console.log("conditions = ", this.remainingActions > 0, this.remainingMoves > 0, condition);
                    }
                    while((this.remainingActions > 0 && this.remainingMoves > 0) || (this.remainingMoves > 0 && condition));
                }
                clearTimeout(timeout);
            }, VIRTUAL_PLAYER_RESPONSE_TIME);
        } else {
            if (!this.aiTurn) {
                console.log(initialPlayer.type + " TYPE")
                this.aiTurn = true;
                if (this.currentActivePlayer) {
                    if(this.currentActivePlayer.type === AiType.Aggressive) {
                        setTimeout(() => {
                            this.attack();
                        }, ATTACK_DELAY);
                    } else {
                        const aiPlayer = this.inCombatPlayers.find(p => p.type);
                        if(aiPlayer.stats.health < aiPlayer.stats.maxHealth && aiPlayer.evadeRemaining > 0) {
                            setTimeout(() => {
                                this.tryEvade(aiPlayer);
                            }, ATTACK_DELAY);
                        } else {
                            setTimeout(() => {
                                this.attack();
                            }, ATTACK_DELAY);
                        }
                    }
                }
            }
        }
    }

    handleAiLostCombat () {
        const deadPlayer = this.inCombatPlayers.find(p => p.stats.health <= 0);
        const spawnPoint = this.lobby.game.map.find(t => t.id === deadPlayer.startPointTileId);
        const currentTileAi = this.lobby.game.map.find(t => t.player && t.player.name === deadPlayer.name);

        let fallbackSpawnTile = spawnPoint;
        
        if (spawnPoint.player && spawnPoint.player.name !== deadPlayer.name) {
            //const adjacentTiles = this.getAdjacentTiles(spawnPoint);
            const validTiles = this.findClosestFreeTiles(spawnPoint, 1);
            if (validTiles.length > 0) {
                fallbackSpawnTile = validTiles[0];
                fallbackSpawnTile.player = currentTileAi.player;
                fallbackSpawnTile.player.evadeRemaining = 2;
                currentTileAi.player = undefined;
                this.sio.to(this.lobbyCode).emit(SocketEvents.PlayerTeleported, { from: currentTileAi, to: fallbackSpawnTile });
            }
        } else if(currentTileAi && spawnPoint.id != currentTileAi.id) {
            spawnPoint.player = currentTileAi.player;
            spawnPoint.player.evadeRemaining = 2;
            currentTileAi.player = undefined;
            this.sio.to(this.lobbyCode).emit(SocketEvents.PlayerTeleported, { from: currentTileAi, to: spawnPoint });
        }
        this.classicGameService.endCombat(this.lobbyCode);
        for(let player of this.classicGameService.gameLobbies[this.lobbyCode].lobby.players) {
            player.stats.health = player.stats.maxHealth;
        }
        const player = this.lobby.players.find(p=>p.name === deadPlayer.name);
        if(player.inventory) {
            const freeTiles = this.findClosestFreeTiles(currentTileAi, player.inventory.length)
            //console.log("freetiles ========= " + freeTiles[0].id);
            //console.log("inventory ========= " + player.inventory.length);
            let updatedTiles: Tile[] = [];
            for (const [i, tile] of freeTiles.entries()) {
                const mapTile = this.lobby.game.map.find(t=>t.id === tile.id);
                mapTile.object = player.inventory[i];
                updatedTiles.push(mapTile);
                delete mapTile.player;
            }
            this.sio.to(this.lobbyCode).emit(SocketEvents.UpdatedInventory, {
                updatedTiles: updatedTiles,
                player: player,
            });
            delete player.inventory;
        }
    }

    private verifyAndSendWinner(vPlayer: FormPlayer): boolean {
        let winningTeam;
        let isWin = false;
        if(this.gameMode === GameMode.Ctf) {
            const player = this.lobby.players.find(p=>p.name === vPlayer.name);
            const hasFlag = player.inventory && player.inventory.some(o=>o.type === GameItemTypes.Flag);
            const isAtStartPoint = this.lobby.game.map.some(t=>t.id === vPlayer.startPointTileId && t.player?.name === vPlayer.name);
            if (hasFlag && isAtStartPoint) {
                isWin = true;
                winningTeam = this.redTeam.some(p=>p.name === vPlayer.name) ? "redTeam" : "blueTeam";
            }
        }
        if (isWin || vPlayer.stats.battlesWon >= 3) {
            this.classicGameService.resetCountdown(this.lobbyCode);
            this.sio.to(this.lobbyCode).emit(SocketEvents.GameWinner, { lobbyCode: this.lobbyCode, winnerName: vPlayer.name, winningTeam: winningTeam});
            isWin = true
        }
        //this.statisticsService.stopTimer(infos.lobbyCode);
        //this.sio.to(infos.lobbyCode).emit(SocketEvents.EndGameStats, this.statisticsService.lobbiesStats.get(infos.lobbyCode).globalStats, this.statisticsService.lobbiesStats.get(infos.lobbyCode).playersStats);
        return isWin;
    }

    private action(vPlayer: FormPlayer) {
        //console.log("IN ACTION METHOD : " + vPlayer.evadeRemaining);
      //  console.log("adjtiles.length = " + vPlayer.name);
        const playerTile = this.lobby.game.map.find(t=>t.player?.name === vPlayer.name);
        //console.log("vplayer Tile " + playerTile.id);
        if (!playerTile) return;
        const adjTiles = this.getAdjacentTiles(playerTile);
       // console.log("adjtiles.length = " + adjTiles.length);
        let door: Tile;
        let adjOpponentsTile: Tile[] = [];
        for (const tile of adjTiles) {
            if (tile.player && tile.player.name !== vPlayer.name && this.isOpponentTeam(tile.player, vPlayer)) {
                adjOpponentsTile.push(tile);
                console.log("adj tile with player id = " + tile.id);
            }
            else if (tile.type === TileTypes.DoorClosed)
                door = tile;
        }

        if (adjOpponentsTile?.length > 0) {
            console.log('player in sight');
            this.remainingActions = 0;
            let opponentTile: Tile;
            if (this.gameMode === GameMode.Ctf) {
                const player = this.lobby.players.find(p=>p.name === vPlayer.name);
                const hasFlag = player.inventory && player.inventory.some(o=>o.type === GameItemTypes.Flag);
                const opponentHasFlag = adjOpponentsTile.find(t=>t.player?.inventory?.some(o=>o?.type === GameItemTypes.Flag));
                if (hasFlag) {
                    const startTile = this.lobby.game.map.find(t=>t.id === player.startPointTileId)
                    const pathToSpawn = this.findShortestPath(player, startTile, false, false).path;
                    if (pathToSpawn.length > 1) {
                        const blockingPlayerTile = adjOpponentsTile.find(t=>t.id === pathToSpawn[1].id);
                        if (blockingPlayerTile)
                            opponentTile = blockingPlayerTile;
                    }
                }
                else if (opponentHasFlag)
                    opponentTile = opponentHasFlag;
            }
            if (this.gameMode === GameMode.Classic)
                opponentTile = adjOpponentsTile[0];
            if (opponentTile)
                return this.initiateCombat(vPlayer, opponentTile, opponentTile.player);
        }

        if (door) {
            this.lobby.game.map.find(t => t.id === door.id).type = TileTypes.DoorOpen;
            this.remainingActions = 0;
            this.sio.to(this.lobbyCode).emit(SocketEvents.DoorChange, door); // UPDATE SERVER
        }
    }

    private initiateCombat(initialPlayer: FormPlayer, destination: Tile, targetPlayer: FormPlayer) {
        this.classicGameService.gameLobbies[this.lobbyCode].lobby.players.forEach((player) => {
            if (player.name === initialPlayer.name || player.name === destination.player.name) {
                player.stats.battleCount = (player.stats.battleCount || 0) + 1;
            }
        });
        this.classicGameService.battles[this.lobbyCode] = { timeLeft: BATTLE_TIME / TICK_RATE };
        const players = this.classicGameService.startBattle(this.lobbyCode, initialPlayer, targetPlayer);
        this.sio.to(this.lobbyCode).emit(SocketEvents.StartBattle, players);
        this.classicGameService.remainingCombatAction[this.lobbyCode] = { actionNb: 2 };
        this.currentActivePlayer = initialPlayer;
        this.inCombatPlayers = players;

        if (this.inCombatPlayers.every(p => p.type)) {
            this.handleCombatBetweenAi();
        } else {
            this.handleAiInitiateCombatWithPlayer();
        }
    }

    private handleCombatBetweenAi () {
        this.sio.to(this.lobbyCode).emit(SocketEvents.CombatBetweenAi, this.inCombatPlayers);
        for(let ai of this.inCombatPlayers) {
            ai.evadeRemaining = 2;
        }
        this.classicGameService.battleTimeouts[this.lobbyCode].timeout = setInterval(() => {
            if(!this.aiTurn) {
                this.aiTurn = true;
                if(this.currentActivePlayer.type === AiType.Aggressive) {
                    setTimeout(() =>{
                        this.attack();
                        if(this.inCombatPlayers.some(p => p.stats.health <= 0)) {
                            const survivingPlayer = this.inCombatPlayers.find(p => p.stats.health > 0);
                            this.sio.to(this.lobbyCode).emit(SocketEvents.CombatBetweenAiDone, { survivingPlayer });
                            this.handleAiLostCombat();
                        }
                    }, ATTACK_DELAY);
                } else {
                    if(this.currentActivePlayer.stats.health < this.currentActivePlayer.stats.maxHealth && this.currentActivePlayer.evadeRemaining > 0) {
                        setTimeout(() =>{
                            this.tryEvade(this.currentActivePlayer);
                        }, ATTACK_DELAY);
                    } else {
                        setTimeout(() => {
                            this.attack();
                            if(this.inCombatPlayers.some(p => p.stats.health <= 0)) {
                                const survivingPlayer = this.inCombatPlayers.find(p => p.stats.health > 0);
                                this.sio.to(this.lobbyCode).emit(SocketEvents.CombatBetweenAiDone, { survivingPlayer });
                                this.handleAiLostCombat();
                            }
                        }, ATTACK_DELAY);
                    }
                }
            }
        }, SERVER_TICK);
    }

    private handleAiInitiateCombatWithPlayer () {
        this.inCombatPlayers.find(p => p.type).evadeRemaining = 2;
        this.classicGameService.battleTimeouts[this.lobbyCode].timeout = setInterval(() => {
            if (this.classicGameService.battles[this.lobbyCode].timeLeft >= 0) {
                this.classicGameService.battles[this.lobbyCode].timeLeft--;
                this.sio.to(this.lobbyCode).emit(
                    SocketEvents.BattleCountdown,
                    (this.classicGameService.battles[this.lobbyCode].timeLeft / TICK_RATE) | 0
                );
                if(this.currentActivePlayer.type && !this.aiTurn) {
                    this.aiTurn = true;
                    if(this.currentActivePlayer.type === AiType.Aggressive) {
                        setTimeout(() => {
                            this.attack();
                        }, ATTACK_DELAY);
                    } else {
                        const aiPlayer = this.inCombatPlayers.find((player) => player.type);
                        if(aiPlayer.stats.health < aiPlayer.stats.maxHealth && aiPlayer.evadeRemaining > 0) {
                            setTimeout(() => {
                                this.tryEvade(aiPlayer);
                            }, ATTACK_DELAY);
                        } else {
                            setTimeout(() => {
                                this.attack();
                            }, ATTACK_DELAY);
                        }
                    }
                }
            } else {
                this.classicGameService.battles[this.lobbyCode].timeLeft = BATTLE_TIME;
                this.sio.to(this.lobbyCode).emit(SocketEvents.ChangeCombatTurn);
            }
        }, SERVER_TICK);
    }

    private tryEvade(aiPlayer: FormPlayer) {
        const roll = Math.random() < EVADE_CHANCE;
        const selfTile = this.lobby.game.map.find((tile) => tile.player?.name === this.currentActivePlayer.name);
        this.sio.to(this.lobbyCode).emit(SocketEvents.ChangeAnimation, { tile: selfTile, animation: 'evade.gif' });
        setTimeout(() => {
            this.sio.to(this.lobbyCode).emit(SocketEvents.ChangeAnimation, { tile: selfTile, animation: 'idle.gif' });
        }, ANIMATION_ATTACK_DELAY);
        if (roll) {
            this.resetAfterRollSuccess(selfTile);
        } else {
            this.aiTurn = false;
            aiPlayer.evadeRemaining--;
            if(!this.inCombatPlayers.every(p => p.type)) {
                this.classicGameService.battles[this.lobbyCode].timeLeft = 0;
            }
            this.currentActivePlayer = 
                this.currentActivePlayer.name === this.inCombatPlayers[0].name
                ? this.inCombatPlayers[1]
                : this.inCombatPlayers[0];
        }
    }

    private resetAfterRollSuccess(selfTile: Tile) {
        this.classicGameService.battles[this.lobbyCode].timeLeft = 0;
        if(this.inCombatPlayers.every(p => p.type)) {
            this.sio.to(this.lobbyCode).emit(SocketEvents.CombatBetweenAiDone);
        } else {
            this.sio.to(this.lobbyCode).emit(SocketEvents.CombatResult, '');
        }
        this.classicGameService.endCombat(this.lobbyCode);
        for(let player of this.classicGameService.gameLobbies[this.lobbyCode].lobby.players) {
            player.stats.health = player.stats.maxHealth;
            if (player.type) {
                player.evadeRemaining = 2;
                selfTile.player.evadeRemaining = 2;
            }
        }
        this.aiTurn = false;
        this.inCombat = false;
    }

    private findClosestFreeTiles(startTile: Tile, count: number): Tile[] {
        const queue: Tile[] = [startTile];
        const visited = new Set<string>();
        const freeTiles: Tile[] = [];
        while (queue.length && freeTiles.length < count) {
            const current = queue.shift();
            if (!current || visited.has(current.id)) continue;
            visited.add(current.id);
            if (!current.hasObject && this.canMoveToTile(current, false, true)) {
                freeTiles.push(current);
            }
            const neighbors = this.getAdjacentTiles(current);
            for (const neighbor of neighbors) {
                if (!visited.has(neighbor.id)) {
                    queue.push(neighbor);
                }
            }
        }
        return freeTiles;
    }

    private getAdjacentTiles(tile: Tile): Tile[] {
        const { x, y } = tile.position;
        return this.lobby.game.map.filter(({ position }) => {
            const dx = Math.abs(position.x - x);
            const dy = Math.abs(position.y - y);
            return (dx === 1 && dy === 0) || (dx === 0 && dy === 1);
        });
    }

    private pathToPriorityItem(player: FormPlayer) {
        let itemTiles: Tile[] = [];
        let shortestPath: { path: Tile[], costs: number[], totalCost: number} = { path: [], costs: [], totalCost: Infinity};
        if (player.type === AiType.Aggressive) {
            const moves = this.getReachableTiles(player);
            for (const t of moves) {
                if (t.hasObject && t.object && t.object.type !== GameItemTypes.StartPoint) {
                    itemTiles.push(t);
                }
            }
        }
        else if (player.type === AiType.Defensive)
            itemTiles =  this.lobby.game.map.filter(t=>t.object && t.object?.type !== GameItemTypes.StartPoint);
        if(itemTiles.length === 0) return shortestPath;
        let priorityItemTile: Tile;
        let cost = 0;
        for(const tile of itemTiles) {
            if(tile.object) {
                const itemPriority = getItemPriority(player, tile.object);
                console.log("object id and then priority cost = ", tile.object.id, itemPriority);
                if(itemPriority > cost) {
                    cost = itemPriority;
                    priorityItemTile = tile;
                }
            }
        }
        return this.findShortestPath(player, priorityItemTile, false, true);
    }

    private pathToClosestDoor(player: FormPlayer) {
        let shortestPath: { path: Tile[], costs: number[], totalCost: number} = { path: [], costs: [], totalCost: Infinity};
        const doors = this.lobby.game.map.filter(t=>t.type === TileTypes.DoorClosed);
        for(const doorTile of doors) {
            if(!doorTile) continue;
            const newPath = this.findShortestPath(player, doorTile, true);
            if (newPath.path.length > 0 && newPath.totalCost < shortestPath.totalCost) {
                shortestPath = newPath;
            }
        }
        //console.log("path to closest Door =============" + shortestPath);
        return shortestPath;
    }

    private getReachableTiles(player: FormPlayer): Tile[] {
        const reachableTiles: Tile[] = [];
        const priorityQueue: { tile: Tile; movementLeft: number }[] = [];
        const visited = new Map<string, number>();
        const startTile = this.lobby.game.map.find((tile) => tile.player?.name === player.name);
        if (!startTile) return [];

        priorityQueue.push({ tile: startTile, movementLeft: this.remainingMoves ?? 0 });
        visited.set(startTile.id, 0);

        while (priorityQueue.length > 0) {
            priorityQueue.sort((a, b) => b.movementLeft - a.movementLeft);
            const popped = priorityQueue.pop();
            if (!popped) continue;
            const { tile, movementLeft } = popped;

            if (movementLeft < (visited.get(tile.id) ?? Infinity)) continue;

            reachableTiles.push(tile);
            for (const neighbor of this.getAdjacentTiles(tile)) {
                if (!this.canMoveToTile(neighbor)) continue;

                const cost = getCostTile(neighbor, player);
                const remainingMovement = movementLeft - cost;

                if (remainingMovement >= 0 && remainingMovement > (visited.get(neighbor.id) ?? -Infinity)) {
                    priorityQueue.push({ tile: neighbor, movementLeft: remainingMovement });
                    visited.set(neighbor.id, remainingMovement);
                }
            }
        }
        return reachableTiles;
    }

    private isOpponentTeam(player1: FormPlayer, player2: FormPlayer) {
        if(this.gameMode === GameMode.Classic) return player1.name !== player2.name;
        const inRedTeam = this.redTeam.some(p=>p.name === player1.name || p.name === player2.name);
        const inBlueTeam = this.blueTeam.some(p=>p.name === player1.name || p.name === player2.name);
        return inRedTeam && inBlueTeam;
    }
    
    private playerWithFlag() {
        return this.lobby.players.find(p => p.inventory && p.inventory.find(o => o.type === GameItemTypes.Flag));
    }

    private pathToFlag(vPlayer: FormPlayer) {
        let destination: Tile;
        destination = this.lobby.game.map.find(t=>t.object?.type === GameItemTypes.Flag);
        if (destination)
            return this.findShortestPath(vPlayer, destination, false, true);
        return { path: [], costs: [], totalCost: Infinity};
    }

    private pathToClosestPlayer(vPlayer: FormPlayer) {
        let shortestPath: { path: Tile[], costs: number[], totalCost: number} = { path: [], costs: [], totalCost: Infinity};
        for(const player of this.lobby.players) {
            if (player.name !== vPlayer.name) {
                if (this.gameMode === GameMode.Ctf && !this.isOpponentTeam(vPlayer, player)) continue;
                const playerTile = this.lobby.game.map.find(t => t.player?.name === player.name);
                if (!playerTile) continue;
                const newPath = this.findShortestPath(vPlayer, playerTile);
                if (newPath.path.length > 0 && newPath.totalCost < shortestPath.totalCost) {
                    shortestPath = newPath;
                }
            }
        }
        return shortestPath;
    }

    private adjustPathWithRemainingMoves(shortestPath: { path: Tile[], costs: number[], totalCost: number}) {
        let path: Tile[] = [];
        path.push(shortestPath.path[0]);
        for (let i = 1; i < shortestPath.path.length; i++) {
            this.remainingMoves -= shortestPath.costs[i];
            if (this.remainingMoves < 0) {
                path = shortestPath.path.slice(0, i);
                break;
            }
            if (i === shortestPath.path.length - 1) {
                path = [...shortestPath.path];
            }
        }
        return path;
    }

    private pathToTake(vPlayer: FormPlayer): Tile[] {
        let path: Tile[] = [];
        let shortestPath: { path: Tile[], costs: number[], totalCost: number} = { path: [], costs: [], totalCost: Infinity};
        const player = this.lobby.players.find(p=>p.name === vPlayer.name);
        if (this.gameMode === GameMode.Ctf) {
            const playerFlag = this.playerWithFlag();
            if (playerFlag) {
                if (playerFlag.name === player.name) {
                    const startpointTile = this.lobby.game.map.find(t=>t.id === player.startPointTileId);
                    shortestPath = this.findShortestPath(player, startpointTile, false, true);
                }
                else if (this.isOpponentTeam(player, playerFlag)) {
                    console.log("opponent has flag");
                    const playerFlagTile = this.lobby.game.map.find(t=>t.player?.name === playerFlag.name);
                    const startpointTile = this.lobby.game.map.find(t=>t.id === playerFlag.startPointTileId);
                    shortestPath = player.type === AiType.Aggressive ? this.findShortestPath(player, playerFlagTile, false, true):
                    this.findShortestPath(player, startpointTile, false, true);
                    console.log("opponent has flag after shortestPath = " + shortestPath.path.length);
                }
            }
            else {
                console.log("no one has flag");
                const flagPath = this.pathToFlag(player);
                if (shortestPath.totalCost === Infinity) {
                    console.log("go to flag");
                    shortestPath = flagPath;
                }
            }
            if (shortestPath.totalCost === Infinity)
                shortestPath = this.pathToClosestDoor(player);
        }

        if (this.gameMode === GameMode.Classic || shortestPath.totalCost === Infinity) {
            console.log("something is blocking the way");
            shortestPath = this.pathToClosestPlayer(vPlayer);
            console.log("path to closest player = ", shortestPath.path.length);
            if (!player.inventory) player.inventory = [];
            const itemPath = this.pathToPriorityItem(player);
            if (itemPath.totalCost !== Infinity) {
                const agroCondition = player.type === AiType.Aggressive && shortestPath.totalCost > this.remainingMoves;
                if ((agroCondition || player.type === AiType.Defensive) && player.inventory.length < 2) {
                    shortestPath = itemPath;
                    console.log("goToItem");
                }
            }
            if(shortestPath.totalCost === Infinity) {
                shortestPath = this.pathToClosestDoor(player);
                console.log("goToclosestDoor");
            }
        }
        console.log("before return empty path");
        if(shortestPath.totalCost === Infinity) return path;
        path = this.adjustPathWithRemainingMoves(shortestPath);
        console.log("adjusted path");
        if (path.length > 1) {
            if (path[path.length-1].type === TileTypes.Ice && !player?.isAffectedByIce && player) {
                player.stats.attack -= 2;
                player.stats.defense -= 2;
                player.isAffectedByIce = true;
            }
            if (path[0].type === TileTypes.Ice && path[path.length-1].type !== TileTypes.Ice && player) {
                player.isAffectedByIce = false;
                player.stats.attack += 2;
                player.stats.defense += 2;
            }
        }
        if (path.length === 1)
            return [];
        return path;
    }

    private findShortestPath(player: FormPlayer, destination: Tile, ignoreDoors: boolean = false, checkforPlayer: boolean = false): { path: Tile[]; costs: number[]; totalCost: number } {
        const startTile = this.lobby.game.map.find((tile) => tile.player?.name === player.name);
        if (!startTile || !destination) return { path: [], costs: [], totalCost: Infinity };
        const cameFrom = new Map<string, Tile>();
        const costSoFar = new Map<string, number>();
        const stepCosts = new Map<string, number>();
        const priorityQueue: { tile: Tile; cost: number }[] = [];
    
        priorityQueue.push({ tile: startTile, cost: 0 });
        costSoFar.set(startTile.id, 0);
    
        while (priorityQueue.length > 0) {
            // Sort by lowest cost first
            priorityQueue.sort((a, b) => a.cost - b.cost);
            const current = priorityQueue.shift()!;
            
            // Early exit if we reach the destination
            if (current.tile.id === destination.id) break;
    
            for (const neighbor of this.getAdjacentTiles(current.tile)) {
                if (!this.canMoveToTile(neighbor, ignoreDoors, checkforPlayer)) continue;
    
                const moveCost = getCostTile(neighbor, player, ignoreDoors);
                const newCost = (costSoFar.get(current.tile.id) ?? Infinity) + moveCost;
    
                if (newCost < (costSoFar.get(neighbor.id) ?? Infinity)) {
                    costSoFar.set(neighbor.id, newCost);
                    cameFrom.set(neighbor.id, current.tile);
                    stepCosts.set(neighbor.id, moveCost);
                    priorityQueue.push({ tile: neighbor, cost: newCost });
                }
            }
        }

        // Reconstruct path only if destination is reachable
        const path: Tile[] = [];
        const costs: number[] = [];
        let currentTile: Tile | undefined = destination;
        
        if (costSoFar.has(destination.id)) {
            while (currentTile && currentTile.id !== startTile.id) {
                path.unshift(currentTile);
                costs.unshift(stepCosts.get(currentTile.id));
                currentTile = cameFrom.get(currentTile.id);
            }
            path.unshift(startTile);
            costs.unshift(0);
        }

        let totalCost: number = costSoFar.get(destination.id);
        if  (ignoreDoors || destination.player) {
            path.pop();
            totalCost -= costs.pop();
        }
        if (path.length === 0)
            totalCost = Infinity;
        return { path, costs, totalCost: totalCost ?? Infinity};
    }

    private async sendValidMovements(path: Tile[]): Promise<void> {
        console.log("in send valid movements");
        return new Promise((resolve) => {
            let index = 0;
            const MOVE_DELAY = 150;
            //let updatedPlayer;
            if (path.length < 2) return;
            //console.log("in sendvalid movements", path);
            // if(path[path.length-1].player) {
            //     path.pop();
            // }
            const timeout = setInterval(() => {
                if (index > path.length - 2) {
                    clearInterval(timeout);
                    return resolve();
                    //return;
                }
                /*
                const selfPLayer = this.classicGameService.gameLobbies[lobbyCode].lobby.players.find(
                    (p) => p.name === player.name,
                ); 
                
                this.classicGameService.gameLobbies[lobbyCode].lobby.game.map.forEach((tile) => {
                    if (tile.position.x === path[index].position.x && tile.position.y === path[index].position.y  && !tile.visited) {
                        tile.visited = true;
                        
                        if (selfPLayer) {
                            selfPLayer.stats.tilesVisitedCount = (selfPLayer.stats.tilesVisitedCount || 0) + 1; // Fallback to 0 if undefined
                        }
                        
                        const genericTilesCount = this.classicGameService.gameLobbies[lobbyCode].lobby.game.map.filter(
                            (t) => t.type === TileTypes.Generic,
                        ).length;
                        this.statisticsService.updateTilesVisitedPercentage(lobbyCode, genericTilesCount);
                    }
                });*/
                // const currentTile = this.lobby.game.map.find(t => t.id === path[index].id);
                // const nextTile = this.lobby.game.map.find(t => t.id === path[index + 1].id);

                // if (currentTile && nextTile) {
                //     // Move player to next tile
                //     nextTile.player = currentTile.player;
                //     currentTile.player = undefined;

                //     // Deduct movement cost
                    
                // }
                // console.log("path.length = " + path.length);
                // console.log("index = " + index);
                //if(index === path.length-1) return resolve();
                this.sio.to(this.lobbyCode).emit(SocketEvents.MovePlayerFromTileToTile, { from: path[index], to: path[index + 1] });

                // const updatedPlayer = this.lobby.game.map.find(t=>t.id === path[0].id).player;
                // const tile = this.lobby.game.map.find(t=>t.id === path[path.length-1].id);
                // tile.player = updatedPlayer;
                // delete this.lobby.game.map.find(t=>t.id === path[0].id).player;
                const updatedPlayer = this.lobby.players.find(p=>p.name === path[index]?.player.name);
                const tileEnd = this.lobby.game.map.find(t=>t.id === path[index+1].id);
                if(tileEnd.object && tileEnd.object?.type !== GameItemTypes.StartPoint) {
                    if(!updatedPlayer.inventory) updatedPlayer.inventory = [];
                    if(updatedPlayer.inventory.length < 2) updatedPlayer.inventory.push(tileEnd.object);
                    //console.log(this.lobby.game.map.find(t=>t.id === path[0].id).player === this.lobby.game.map.find(t=>t.player?.name === updatedPlayer.name).player);
                    // console.log("in grabbed");
                    // console.log(this.lobby.game.map.find(t=>t.player?.name === updatedPlayer.name).player);
                    
                    this.sio.to(this.lobbyCode).emit(SocketEvents.PlayerCollectedItem, {
                        playerName: updatedPlayer.name,
                        updatedInventory: updatedPlayer.inventory,
                        updatedTile: { ...tileEnd, hasObject: false, object: undefined },
                        newItem: tileEnd.object, 
                    });
                    delete tileEnd.object;
                    tileEnd.hasObject = false;
                }
                tileEnd.player = updatedPlayer;
                delete this.lobby.game.map.find(t=>t.id === path[index].id).player;
                /*            
                const to = path[index + 1];
                if (to.hasObject && !(to.object?.type === GameItemTypes.StartPoint)) {
                    const selfPLayer = this.classicGameService.gameLobbies[lobbyCode].lobby.players.find(p => p.name === player.name);
                    if (selfPLayer){
                        if (!selfPLayer.inventory) {
                            selfPLayer.inventory = [];
                        }
                        else {
                            const collectedItem = to.object; 
                            selfPLayer.inventory.push(collectedItem);
                            to.hasObject = false;
                            to.object = undefined;
                            
                            this.sio.to(lobbyCode).emit(SocketEvents.PlayerCollectedItem, {
                                playerName: selfPLayer.name,
                                updatedInventory: selfPLayer.inventory,
                                updatedTile: to,
                                newItem: collectedItem, 
                            });                              
                        }
                    }
                    clearInterval(timeout);
                    return;
                } */
                index++;
            }, MOVE_DELAY);

            // if(path.length >= 2) {
            //     const tileEnd = this.lobby.game.map.find((mapTile) => mapTile.id === path[path.length - 1].id);
            //     tileEnd.player = {...player};
            //     if (grabItem && tileEnd.object) {
            //         if (!tileEnd.player.inventory)
            //             tileEnd.player.inventory = [];
            //         tileEnd.player.inventory.push(tileEnd.object);
            //         tileEnd.hasObject = false;
            //         this.sio.to(this.lobbyCode).emit(SocketEvents.PlayerCollectedItem, {
            //             playerName: tileEnd.player.name,
            //             updatedInventory: tileEnd.player.inventory,
            //             updatedTile: tileEnd,
            //             newItem: tileEnd.object, 
            //         });
            //         tileEnd.object = undefined;
            //     }
            //     //updatedPlayer = { ...tileEnd.player };
            // }
            

            //console.log("updated player ======================", updatedPlayer);
            // const updatedPlayer = this.lobby.game.map.find(t=>t.id === path[0].id).player;
            // const tile = this.lobby.game.map.find(t=>t.id === path[path.length-1].id);
            // tile.player = updatedPlayer;
            // delete this.lobby.game.map.find(t=>t.id === path[0].id).player;
        });
    }

    private canMoveToTile(tile: Tile, ignoreDoors: boolean = false, checkforPlayer: boolean = false): boolean {
        if (ignoreDoors) {
            return tile.type !== TileTypes.Wall;
        }
        else if(checkforPlayer) {
            return tile.type !== TileTypes.Wall && tile.type !== TileTypes.DoorClosed && !tile.player;
        }
        return tile.type !== TileTypes.Wall && tile.type !== TileTypes.DoorClosed;
    } 

    private attack() {
        if (this.currentActivePlayer && this.currentActivePlayer.type && this.classicGameService.battleTimeouts[this.lobbyCode] && this.classicGameService.battles[this.lobbyCode].timeLeft) {
            const enemy = this.inCombatPlayers.find((player) => player.name !== this.currentActivePlayer.name);
            const enemyTileType = this.lobby.game.map.find((tile) => tile.player?.name === enemy.name)?.type;
            let players: {
                attacker: FormPlayer;
                defender: FormPlayer;
                lobbyCode: string;
                isDebug: boolean;
            };

            if (enemyTileType === TileTypes.Ice) {
                const enemyClone = { ...enemy };
                enemyClone.stats.attack -= 2;
                enemyClone.stats.defense -= 2;
                players = {
                    attacker: this.currentActivePlayer,
                    defender: enemyClone,
                    lobbyCode: this.lobbyCode,
                    isDebug: false,
                };
            } else {
                players = {
                    attacker: this.currentActivePlayer,
                    defender: enemy,
                    lobbyCode: this.lobbyCode,
                    isDebug: false,
                };
            }

            const result = this.calculateDiceRoll(players.attacker, players.defender, players.lobbyCode, players.isDebug);
            const resultStats = result < 0 ? 0 : result;

            if(this.inCombatPlayers.every(p => p.type) && result>0) {
                enemy.stats.health -= result;
            }
            this.classicGameService.gameLobbies[players.lobbyCode].lobby.players.forEach((player) => {
                if (player.name === players.attacker.name) {
                    player.stats.totalDamageDealt = (player.stats.totalDamageDealt ?? 0) + resultStats;
                }
                if (player.name === players.defender.name) {
                    player.stats.totalHealthLost = (player.stats.totalHealthLost ?? 0) + resultStats;
                }
            });
            //this.statisticsService.updatePlayersList(players.lobbyCode, this.classicGameService.gameLobbies[players.lobbyCode].lobby.players);
            
            const selfTile = this.lobby.game.map.find((tile) => tile.player?.name === this.currentActivePlayer.name);
            this.sio.to(players.lobbyCode).emit(SocketEvents.ChangeAnimation, { tile: selfTile, animation: 'attack.gif' });
            setTimeout(() => {
                this.sio.to(players.lobbyCode).emit(SocketEvents.ChangeAnimation, { tile: selfTile, animation: 'idle.gif' });
                if(this.classicGameService.battles[this.lobbyCode]) {
                    if(!this.inCombatPlayers.every(p => p.type)) this.classicGameService.battles[this.lobbyCode].timeLeft = 0;
                    this.currentActivePlayer = 
                        this.currentActivePlayer.name === this.inCombatPlayers[0].name
                        ? this.inCombatPlayers[1]
                        : this.inCombatPlayers[0];
                }
                this.aiTurn = false;
            }, ANIMATION_ATTACK_DELAY); 
            this.sio.to(players.lobbyCode).emit(SocketEvents.DamageResult, { damage: result, defender: players.defender, attacker: players.attacker});
        }
    }

    private calculateDiceRoll(attacker: FormPlayer, defender: FormPlayer, lobbyCode: string, isDebug: boolean): number {
        const attackerValue = attacker.dice4Value === 'attack' ? MIN_ATTACK : MAX_ATTACK;
        const defenderValue = defender.dice4Value === 'attack' ? MAX_ATTACK : MIN_ATTACK;
        const damageRoll = isDebug ? attackerValue : Math.floor(Math.random() * attackerValue) + 1;
        const defenseRoll = isDebug ? 1 : Math.floor(Math.random() * defenderValue) + 1;
        this.sio.to(lobbyCode).emit(SocketEvents.DiceResults, { damageRoll, defenseRoll, attacker, defender});
        const damage = attacker.stats.attack + damageRoll;
        const defense = defender.stats.defense + defenseRoll;
        return damage - defense;
    }
};