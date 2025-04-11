import { MAX_ATTACK, MIN_ATTACK } from "@app/constants/in-game";
import { VIRTUAL_PLAYER_RESPONSE_TIME } from "@common/constants/constants";
import { SocketEvents } from "@common/enums/socket-event";
import { TileTypes } from "@common/enums/tile-type";
import { FormPlayer } from "@common/interfaces/form-player";
import { getCostTile, Tile } from "@common/interfaces/tile";
import * as io from 'socket.io';
import { ClassicGameService } from "../classic-game-service/classic-game.service";

export class VirtualPlayerService {
    inCombatPlayers: FormPlayer[] = [];
    currentActivePlayer: FormPlayer;
    aiTurn: boolean = false;
    inCombat: boolean = false;
    private sio: io.Server;
    private classicGameService: ClassicGameService;
    private lobbyCode: string;
    //private statisticsService: StatisticsService;

    constructor(sio: io.Server, classicGameService: ClassicGameService) {
        this.sio = sio;
        this.classicGameService = classicGameService;
        //this.statisticsService = new StatisticsService();
    }

    //info: { path: Tile[]; lobbyCode: string; player: FormPlayer}

    simulateTurn(code: string, initialPlayer: FormPlayer, targetPlayer: FormPlayer) {
        this.lobbyCode = code;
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


        setTimeout(() => {
            if(this.classicGameService.gameLobbies[this.lobbyCode]) {
                const path = this.virtualPlayerPath(this.lobbyCode, targetPlayer);
                if (path) this.sendValidMovements(path, initialPlayer);
            }
        }, VIRTUAL_PLAYER_RESPONSE_TIME);
        
        if(false)
        this.attackInCombat();
        return;
    }

    getAdjacentTiles(tile: Tile, map: Tile[]): Tile[] {
        const { x, y } = tile.position;
        return map.filter(({ position }) => {
            const dx = Math.abs(position.x - x);
            const dy = Math.abs(position.y - y);
            return (dx === 1 && dy === 0) || (dx === 0 && dy === 1);
        });
    }

    getReachableTiles(player: FormPlayer): Tile[] {
        const reachableTiles: Tile[] = [];
        const priorityQueue: { tile: Tile; movementLeft: number }[] = [];
        const visited = new Map<string, number>();
        const map = this.classicGameService.gameLobbies[this.lobbyCode].lobby.game.map;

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
            if (map) {
                for (const neighbor of this.getAdjacentTiles(tile, map)) {
                    if (!this.canMoveToTile(neighbor)) continue;

                    const cost = getCostTile(neighbor, player!);
                    const remainingMovement = movementLeft - cost;

                    if (remainingMovement >= 0 && remainingMovement > (visited.get(neighbor.id) ?? -Infinity)) {
                        priorityQueue.push({ tile: neighbor, movementLeft: remainingMovement });
                        visited.set(neighbor.id, remainingMovement);
                    }
                }
            }
        }
        return reachableTiles;
    }
    
    private virtualPlayerPath(lobbyCode: string, player: FormPlayer): Tile[] {

        const reachableTiles = this.getReachableTiles(player);
        const map = this.classicGameService.gameLobbies[lobbyCode].lobby.game.map;
        const targetPlayer = this.findTargetPlayerInReachableTiles(reachableTiles, player);

        if (!targetPlayer) return [];

        const targetTile = this.findTileForPlayer(targetPlayer);

        const initialTile = map.find((mapTile) => mapTile.player?.name === player.name);

        const shortestPath = this.findShortestPath(player, targetTile, map);

        if (reachableTiles.some((e) => e.id === shortestPath[shortestPath.length-1].id)) {
            let shortestPath: Tile[] = [];

            if (initialTile) {
                shortestPath.unshift(initialTile);
            }

            if (shortestPath[shortestPath.length-1].type === TileTypes.Ice && !player?.isAffectedByIce && player) {
                player.stats.attack -= 2;
                player.stats.defense -= 2;
                player.isAffectedByIce = true;
            }

            if (initialTile?.type === TileTypes.Ice && shortestPath[shortestPath.length-1].type !== TileTypes.Ice && player) {
                player.isAffectedByIce = false;
                player.stats.attack += 2;
                player.stats.defense += 2;
            }
        }
        return this.findShortestPath(player, targetTile, map);
    }

    private findTargetPlayerInReachableTiles(reachableTiles: Tile[], player: FormPlayer): FormPlayer | undefined {
        for (const tile of reachableTiles) {
            if (tile.player && tile.player.name !== player.name) {
                return tile.player;
            }
        }
        return undefined;
    }
    
    private findTileForPlayer(player: FormPlayer): Tile | undefined {
        const map = this.classicGameService.gameLobbies[this.lobbyCode].lobby.game.map;
        return map.find((tile) => tile.player?.name === player.name);
    }

    findShortestPath(player: FormPlayer, destination: Tile, map: Tile[]): Tile[] {
        const startTile = map.find((tile) => tile.player?.name === player.name);
        if (!startTile) return [];

        const cameFrom = new Map<string, Tile>();
        const costSoFar = new Map<string, number>();
        const priorityQueue: { tile: Tile; cost: number }[] = [];

        priorityQueue.push({ tile: startTile, cost: 0 });
        costSoFar.set(startTile.id, 0);

        while (priorityQueue.length > 0) {
            priorityQueue.sort((a, b) => a.cost - b.cost);
            const popped = priorityQueue.shift();
            if (!popped) continue;
            const { tile } = popped;

            if (tile.id === destination.id) break;
            for (const neighbor of this.getAdjacentTiles(tile, map)) {
                if (!this.canMoveToTile(neighbor)) continue;

                const newCost = (costSoFar.get(tile.id) ?? Infinity) + getCostTile(neighbor,player!);

                if (newCost < (costSoFar.get(neighbor.id) ?? Infinity)) {
                    costSoFar.set(neighbor.id, newCost);
                    cameFrom.set(neighbor.id, tile);
                    priorityQueue.push({ tile: neighbor, cost: newCost });
                }
            }
        }

        const path: Tile[] = [];
        let current: Tile | undefined = destination;
        while (current && current.id !== startTile.id) {
            path.unshift(current);
            current = cameFrom.get(current.id);
        }
        
        if (current && current.id === startTile.id) {
            path.unshift(startTile);
        }

        path.pop();
        return path;
    }

    private sendValidMovements(path: Tile[], player: FormPlayer) {
    //socket.on(SocketEvents.ValidMovement, (info: { path: Tile[]; lobbyCode: string; player: FormPlayer}) => {
        let index = 0;
        const MOVE_DELAY = 150;
        const timeout = setInterval(() => {
            if (index > path.length - 2) {
                clearInterval(timeout);
                if(path.length >= 2) {
                    const initialTile = this.classicGameService.gameLobbies[this.lobbyCode].lobby.game.map.find((mapTile) => mapTile.player?.name === player.name);
                    const tileEnd = this.classicGameService.gameLobbies[this.lobbyCode].lobby.game.map.find((mapTile) => mapTile.id === path[path.length-1].id); 
                    tileEnd.player = initialTile.player;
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
    
    private attackInCombat () {
        if (this.currentActivePlayer.type && !this.aiTurn && this.classicGameService.battles[this.lobbyCode].timeLeft) {
            this.aiTurn = true;
            setTimeout(() => {
                const enemy = this.inCombatPlayers.find((player) => player.name !== this.currentActivePlayer.name);

                const enemyTileType = this.classicGameService.gameLobbies[this.lobbyCode].lobby.game.map.find((tile) => tile.player?.name === enemy.name)?.type;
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
                
                if(this.classicGameService.battles[this.lobbyCode].timeLeft > 0) {
                    this.classicGameService.battles[this.lobbyCode].timeLeft = 0;
                }
                this.sio.to(players.lobbyCode).emit(SocketEvents.DamageResult, { damage: result, defender: players.defender });
            }, 2000);
            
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