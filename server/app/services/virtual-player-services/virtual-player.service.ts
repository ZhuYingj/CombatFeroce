import { MAX_ATTACK, MIN_ATTACK } from "@app/constants/in-game";
import { SERVER_TICK, TICK_RATE } from "@app/constants/server";
import { BATTLE_TIME, VIRTUAL_PLAYER_RESPONSE_TIME } from "@common/constants/constants";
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
    private sio: io.Server;
    private classicGameService: ClassicGameService;
    private lobbyCode: string;
    private lobby: Lobby;
    //private statisticsService: StatisticsService;

    constructor(sio: io.Server, classicGameService: ClassicGameService) {
        this.sio = sio;
        this.classicGameService = classicGameService;
        //this.statisticsService = new StatisticsService();
    }

    //info: { path: Tile[]; lobbyCode: string; player: FormPlayer}

    simulateTurn(code: string, initialPlayer: FormPlayer, targetPlayer?: FormPlayer) {
        this.lobbyCode = code;
        this.lobby = this.classicGameService.gameLobbies[code].lobby;
        //         JV agressif:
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
            setTimeout(() => {
                if (this.lobby) {
                    const path = this.pathToTake(initialPlayer);
                    if (path) this.sendValidMovements(path, initialPlayer, path[path.length-1].hasObject && !path[path.length-1].player);
                    if (false) {
                   // if (initialPlayer.actionsRemaining > 0) {
                        this.classicGameService.battles[this.lobbyCode] = { timeLeft: BATTLE_TIME / TICK_RATE };
                        const players = this.classicGameService.startBattle(this.lobbyCode, initialPlayer, path[path.length - 1].player);
                        this.sio.to(this.lobbyCode).emit(SocketEvents.StartBattle, players);
                        this.classicGameService.remainingCombatAction[this.lobbyCode] = { actionNb: 2 };
    
                        this.currentActivePlayer = initialPlayer;
                        this.inCombatPlayers = players;
                        this.inCombat = true;
                        this.isMyTurn = true;
    
                        this.classicGameService.battleTimeouts[this.lobbyCode].timeout = setInterval(() => {
                            if (this.classicGameService.battles[this.lobbyCode].timeLeft >= 0) {
                                this.classicGameService.battles[this.lobbyCode].timeLeft--;
                                this.sio.to(this.lobbyCode).emit(
                                    SocketEvents.BattleCountdown,
                                    (this.classicGameService.battles[this.lobbyCode].timeLeft / TICK_RATE) | 0
                                );
                            } else {
                                this.currentActivePlayer =
                                    this.currentActivePlayer.name === this.inCombatPlayers[0].name
                                        ? this.inCombatPlayers[1]
                                        : this.inCombatPlayers[0];
    
                                this.aiTurn = false;
                                this.isMyTurn = this.currentActivePlayer.name.startsWith("JV");
                                this.sio.to(this.lobbyCode).emit(SocketEvents.ChangeCombatTurn);
    
                                if (this.isMyTurn) {
                                    this.simulateTurn(this.lobbyCode, this.currentActivePlayer, this.inCombatPlayers.find(p => p.name !== this.currentActivePlayer.name)!);
                                }
                            }
                        }, SERVER_TICK);
                    }
                }
            }, VIRTUAL_PLAYER_RESPONSE_TIME);
        } else {
            if (!this.aiTurn) {
                this.aiTurn = true;
                setTimeout(() => {
                    this.attackInCombat();
                }, 2000);
            }
        }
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
        const moves = this.getReachableTiles(player);
        //console.log("moves = ", moves);
        for (const t of moves) {
            if (t.hasObject && (t.object.id <= 6 || t.object.id === 9)) {
                itemTiles.push(t);
            }
        }
        //console.log("itemTiles = ", itemTiles);
        if(itemTiles.length === 0) return null;
        let priorityItemTile: Tile;
        let cost = 0;
        for(const tile of itemTiles) {
            const itemPriority = getItemPriority(player, tile.object);
            priorityItemTile = itemPriority > cost ? tile : priorityItemTile;
        }
        //console.log(priorityItemTile);
        return this.findShortestPath(player, priorityItemTile);
    }

    private getReachableTiles(player: FormPlayer): Tile[] {
        const reachableTiles: Tile[] = [];
        const priorityQueue: { tile: Tile; movementLeft: number }[] = [];
        const visited = new Map<string, number>();
        const map = this.lobby.game.map;

        const startTile = map.find((tile) => tile.player?.name === player.name);
        if (!startTile) return [];

        priorityQueue.push({ tile: startTile, movementLeft: player.stats.movement ?? 0 });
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

                const cost = getCostTile(neighbor, player!);
                const remainingMovement = movementLeft - cost;

                if (remainingMovement >= 0 && remainingMovement > (visited.get(neighbor.id) ?? -Infinity)) {
                    priorityQueue.push({ tile: neighbor, movementLeft: remainingMovement });
                    visited.set(neighbor.id, remainingMovement);
                }
            }
        }
        return reachableTiles;
    }
    
    private pathToTake(vPlayer: FormPlayer): Tile[] {
        let path: Tile[] = [];
        let shortestPath: { path: Tile[], costs: number[], totalCost: number} = { path: [], costs: [], totalCost: Infinity};
        for(const player of this.lobby.players) {
            if (player.name !== vPlayer.name) {
                //const playerTile = this.lobby.game.map.find((tile) => tile.player?.name === vPlayer.name);
                const playerTile = this.lobby.game.map.find(t => t.player?.name === player.name);
                if (!playerTile) continue;
                const newPath = this.findShortestPath(vPlayer, playerTile);
                //shortestPath = newPath.totalCost < shortestPath.totalCost ? newPath : shortestPath;
                if (newPath.path.length > 0 && newPath.totalCost < shortestPath.totalCost) {
                    shortestPath = newPath;
                }
            }
        }
        //console.log(shortestPath, 'shortestPath');
        if (shortestPath.totalCost === Infinity || shortestPath.path.length === 0) {
            const itemPath = this.pathToPriorityItem(vPlayer);
            return itemPath?.path ?? [];
        }
        if (!vPlayer.inventory)
            vPlayer.inventory = [];
        //console.log(shortestPath.totalCost, vPlayer.stats.movement, vPlayer.inventory.length);
        if(shortestPath.totalCost > vPlayer.stats.movement && vPlayer.inventory.length < 2) {
            const itemPath = this.pathToPriorityItem(vPlayer);
            if (itemPath) {
                //console.log("itemPath = ", itemPath);
                return itemPath.path;
            }
            // else { if surrouned by walls then need to find the door
            //     this.findShortestPath();
            // }
        }
        let remainingMovement = vPlayer.stats.movement;
        path.push(shortestPath.path[0]);
        for (let i = 1; i < shortestPath.path.length; i++) {
            remainingMovement -= shortestPath.costs[i];
            if (remainingMovement < 0) {
                path = shortestPath.path.slice(0, i);
                // if (i < shortestPath.path.length - 2) {
                //     const itemPath = this.pathToPriorityItem(vPlayer);
                //     if (itemPath)
                //         path = itemPath.path;
                //     console.log(path);
                // }
                break;
            }
            if (i === shortestPath.path.length - 1) {
                path = [...shortestPath.path];
                break;
            }
        }
        const player = this.lobby.game.map.find((tile) => tile.player?.name === vPlayer.name).player;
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
        //console.log("path = ", path)
        return path;
    }

    private findShortestPath(player: FormPlayer, destination: Tile): { path: Tile[]; costs: number[]; totalCost: number } {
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
                if (!this.canMoveToTile(neighbor)) continue;
    
                const moveCost = getCostTile(neighbor, player);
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
                costs.unshift(stepCosts.get(currentTile.id) ?? 0);
                currentTile = cameFrom.get(currentTile.id);
            }
            path.unshift(startTile);
        }
    
        return { path, costs, totalCost: costSoFar.get(destination.id) ?? Infinity };
        // const cameFrom = new Map<string, Tile>();
        // const costSoFar = new Map<string, number>();
        // const stepCosts = new Map<string, number>();
        // const priorityQueue: { tile: Tile; cost: number }[] = [];

        // priorityQueue.push({ tile: startTile, cost: 0 });
        // costSoFar.set(startTile.id, 0);

        // while (priorityQueue.length > 0) {
        //     priorityQueue.sort((a, b) => a.cost - b.cost);
        //     const popped = priorityQueue.shift();
        //     if (!popped) continue;
        //     const { tile } = popped;

        //     if (tile.id === destination.id) break;
        //     for (const neighbor of this.getAdjacentTiles(tile)) {
        //         if (!this.canMoveToTile(neighbor)) continue;
        //         const tileCost = getCostTile(neighbor, player);
        //         const newCost = (costSoFar.get(tile.id) ?? Infinity) + tileCost;
        //         if (newCost < (costSoFar.get(neighbor.id) ?? Infinity)) {
        //             costSoFar.set(neighbor.id, newCost);
        //             cameFrom.set(neighbor.id, tile);
        //             stepCosts.set(neighbor.id, tileCost); 
        //             priorityQueue.push({ tile: neighbor, cost: newCost });
        //         }
        //     }
        // }
        // const path: Tile[] = [];
        // const costs: number[] = [];
        // let current: Tile | undefined = destination;
        // while (current && current.id !== startTile.id) {
        //     path.unshift(current);
        //     costs.unshift(stepCosts.get(current.id) ?? 0);
        //     current = cameFrom.get(current.id);
        // }
        // if (current && current.id === startTile.id) {
        //     path.unshift(startTile);
        // }
        // const totalCost = costSoFar.get(destination.id) ?? 0;
        // return { path, costs, totalCost };
    }

    private sendValidMovements(path: Tile[], player: FormPlayer, grabItem: boolean) {
    //socket.on(SocketEvents.ValidMovement, (info: { path: Tile[]; lobbyCode: string; player: FormPlayer}) => {
        let index = 0;
        const MOVE_DELAY = 150;
        const timeout = setInterval(() => {
            const condition = grabItem ? 2 : 3;
            if (index > path.length - condition) {
                clearInterval(timeout);
                if(path.length >= condition) {
                    const initialTile = this.lobby.game.map.find((mapTile) => mapTile.player?.name === player.name);
                    const tileEnd = this.lobby.game.map.find((mapTile) => mapTile.id === path[path.length - condition + 1].id);
                    //if (tileEnd.player) return;
                    tileEnd.player = initialTile.player;
                    if (grabItem) {
                        if (!tileEnd.player.inventory)
                            tileEnd.player.inventory = [];
                        tileEnd.player.inventory.push(tileEnd.object);
                        tileEnd.hasObject = false;
                        const newItem = tileEnd.object;
                        tileEnd.object = undefined;
                        this.sio.to(this.lobbyCode).emit(SocketEvents.PlayerCollectedItem, {
                            playerName: tileEnd.player.name,
                            updatedInventory: tileEnd.player.inventory,
                            updatedTile: tileEnd,
                            newItem: newItem, 
                        });
                    }
                    initialTile.player = undefined;
                }
                return;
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

            this.sio.to(this.lobbyCode).emit(SocketEvents.MovePlayerFromTileToTile, { from: path[index], to: path[index + 1] });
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
    }

    private canMoveToTile(tile: Tile): boolean {
        return tile.type !== TileTypes.Wall && tile.type !== TileTypes.DoorClosed;
    }

    private attackInCombat() {
        if (this.currentActivePlayer.type && this.classicGameService.battles[this.lobbyCode].timeLeft) {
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
                    this.classicGameService.battles[this.lobbyCode].timeLeft = 0;
                }
            }, 500); 
            this.sio.to(players.lobbyCode).emit(SocketEvents.DamageResult, { damage: result, defender: players.defender });
        }
    }

    private calculateDiceRoll(attacker: FormPlayer, defender: FormPlayer, lobbyCode: string, isDebug: boolean): number {
        const attackerValue = attacker.dice4Value === 'attack' ? MIN_ATTACK : MAX_ATTACK;
        const defenderValue = defender.dice4Value === 'attack' ? MAX_ATTACK : MIN_ATTACK;
        const damageRoll = isDebug ? attackerValue : Math.floor(Math.random() * attackerValue) + 1;
        const defenseRoll = isDebug ? 1 : Math.floor(Math.random() * defenderValue) + 1;
        this.sio.to(lobbyCode).emit(SocketEvents.DiceResults, { damageRoll, defenseRoll });
        const damage = attacker.stats.attack + damageRoll;
        const defense = defender.stats.defense + defenseRoll;
        return damage - defense;
    }
};