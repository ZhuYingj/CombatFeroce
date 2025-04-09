import { GameItemTypes } from "@common/enums/game-item-types";
import { SocketEvents } from "@common/enums/socket-event";
import { TileTypes } from "@common/enums/tile-type";
import { FormPlayer } from "@common/interfaces/form-player";
import { Tile } from "@common/interfaces/tile";
import * as http from 'http';
import * as io from 'socket.io';
import { ClassicGameService } from "../classic-game-service/classic-game.service";
import { StatisticsService } from "../statistics-service/statistics.service";

export class VirtualPlayerService {
    private sio: io.Server;
    private classicGameService: ClassicGameService;
    private statisticsService: StatisticsService;

    constructor(server: http.Server, classicGameService: ClassicGameService) {
        this.sio = new io.Server(server, {
            cors: { origin: '*', methods: ['GET', 'POST'] },
        });
        this.classicGameService = classicGameService;
        this.statisticsService = new StatisticsService();
    }

    //info: { path: Tile[]; lobbyCode: string; player: FormPlayer}

    simulateTurn(lobbyCode: string, player: FormPlayer) {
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
        const path = this.virtualPlayerPath();
        if (path)
            this.sendValidMovements(lobbyCode, path, player);
        return;
    }

    private virtualPlayerPath(): Tile[] {

        //return Tile[];
        return [];
    }

    private sendValidMovements(lobbyCode: string, path: Tile[], player: FormPlayer) {
    //socket.on(SocketEvents.ValidMovement, (info: { path: Tile[]; lobbyCode: string; player: FormPlayer}) => {
        let index = 0;
        const MOVE_DELAY = 150;
        const timeout = setInterval(() => {
            if (index > path.length - 2) {
                clearInterval(timeout);
                return;
            }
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
            });

            this.sio.to(lobbyCode).emit(SocketEvents.MovePlayerFromTileToTile, { from: path[index], to: path[index + 1] });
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
            }
            index++;
        }, MOVE_DELAY);
    }
};