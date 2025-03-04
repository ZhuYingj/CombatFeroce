import { Game } from '@app/interfaces/game';
import { GameItemTypes } from '@app/interfaces/game-object';
import { Tile, TileTypes } from '@app/interfaces/tile';
import { Service } from 'typedi';
import { DatabaseService } from '../database-services/database.service';

const SMALL_MAP_SIZE = 10;
const MEDIUM_MAP_SIZE = 15;
const SMALL_MAP_ITEMS = 2;
const MEDIUM_MAP_ITEMS = 4;
const LARGE_MAP_ITEMS = 6;
const SMALL_MAP_START_POINTS = 2;
const MEDIUM_MAP_START_POINTS = 4;
const LARGE_MAP_START_POINTS = 6;

@Service()
export class GamesService {
    private gameListName = 'GAMES';

    constructor(private dbService: DatabaseService) {
        this.dbService.start();
    }

    get gamesCollection() {
        return this.dbService.db.collection(this.gameListName);
    }

    async getAllGames() {
        return await this.gamesCollection.find().toArray();
    }

    async getGameByName(gameName: string) {
        return await this.gamesCollection.findOne({ name: gameName });
    }

    async getGamebyId(gameId: string) {
        return await this.gamesCollection.findOne({ id: gameId });
    }

    async addGame(game: Game) {
        try {
            const gameExists = await this.getGamebyId(game.id);
            if (gameExists) {
                throw new Error('Game already exists');
            }
            return await this.gamesCollection.insertOne(game);
        } catch (error) {
            return null;
        }
    }

    async deleteGame(gameId: string) {
        const result = await this.gamesCollection.deleteOne({ id: gameId });
        return result.deletedCount === 0 ? false : true;
    }

    async getAllPublicGames() {
        const items = await this.gamesCollection.find({ isVisible: true }).toArray();
        return items;
    }

    async getGameValidity(gameId: string, isAdmin: boolean) {
        const game = await this.gamesCollection.findOne({ id: gameId });
        return (game && game.isVisible) || isAdmin ? true : false;
    }

    async updateGameVisibilityById(gameId: string, visibility: Partial<{ [key: string]: boolean }>) {
        const updatedGame = await this.gamesCollection.findOneAndUpdate({ id: gameId }, { $set: visibility }, { returnDocument: 'after' });
        return updatedGame ? true : false;
    }

    async updateGame(game: Game) {
        await this.gamesCollection.findOneAndUpdate(
            { id: game.id },
            {
                $set: {
                    name: game.name,
                    description: game.description,
                    lastModified: new Date(),
                    imageUrl: game.imageUrl,
                    nStartPoints: game.nStartPoints,
                    map: game.map,
                },
            },
        );
    }

    async isValidMap(game: Game, errors: string[]) {
        const map = game.map;
        const mapErrors: string[] = [];
        if (!map) {
            mapErrors.push('La carte est manquante');
            return false;
        }
        const mapSize = Math.sqrt(map.length);
        this.validateMapStructure(game, map, mapSize, mapErrors);
        const inaccessibleTiles = this.findInaccessibleTiles(map, mapSize);
        if (inaccessibleTiles.length > 0) {
            mapErrors.push(` Certaines tuiles sont inaccessibles à cause des murs : (${inaccessibleTiles[0]})`);
        }

        if (mapErrors.length > 0) {
            errors.push(...mapErrors);
            return false;
        }

        return true;
    }

    private validateMapStructure(game: Game, map: Tile[], mapSize: number, errors: string[]) {
        let terrainCount = 0;
        let hasFlag = false;
        let startpoints = 0;
        let itemCount = 0;

        for (let i = 0; i < map.length; i++) {
            const tile = map[i];

            if (tile.type === TileTypes.GENERIC) terrainCount++;
            if (tile.object && tile.object.type !== GameItemTypes.FLAG && tile.object.type !== GameItemTypes.STARTPOINT) itemCount++;
            if (game.mode === 'ctf' && tile.object?.type === GameItemTypes.FLAG) hasFlag = true;
            if (tile.object?.type === GameItemTypes.STARTPOINT) startpoints++;

            this.validateDoorPlacement(map, i, mapSize, errors);
        }

        if (terrainCount < (mapSize * mapSize) / 2) {
            errors.push('Au moins 50% de la carte doit être couverte de terrain');
        }

        if (!hasFlag && game.mode === 'ctf') {
            errors.push('Vous devez placer un drapeau dans un mode CTF');
        }

        return this.validateItemPlacement(mapSize, startpoints, itemCount, errors);
    }

    private validateDoorPlacement(map: Tile[], index: number, mapSize: number, errors: string[]) {
        const tile = map[index];
        if (tile.type !== TileTypes.DOORCLOSED && tile.type !== TileTypes.DOOROPEN) return true;

        const x = index % mapSize;
        const y = Math.floor(index / mapSize);

        if (this.isValidHorizontalDoor(map, index, mapSize) || this.isValidVerticalDoor(map, index, mapSize)) {
            return true;
        }

        errors.push(`Porte à la position (${x}, ${y}) n'est pas placée correctement`);
        return false;
    }

    private isValidHorizontalDoor(map: Tile[], index: number, mapSize: number): boolean {
        const x = index % mapSize;
        const y = Math.floor(index / mapSize);

        return (
            x > 0 &&
            x < mapSize - 1 &&
            map[index - 1].type === TileTypes.WALL &&
            map[index + 1].type === TileTypes.WALL &&
            y > 0 &&
            y < mapSize - 1 &&
            map[index - mapSize].type === TileTypes.GENERIC &&
            map[index + mapSize].type === TileTypes.GENERIC
        );
    }

    private isValidVerticalDoor(map: Tile[], index: number, mapSize: number): boolean {
        const x = index % mapSize;
        const y = Math.floor(index / mapSize);

        return (
            y > 0 &&
            y < mapSize - 1 &&
            map[index - mapSize].type === TileTypes.WALL &&
            map[index + mapSize].type === TileTypes.WALL &&
            x > 0 &&
            x < mapSize - 1 &&
            map[index - 1].type === TileTypes.GENERIC &&
            map[index + 1].type === TileTypes.GENERIC
        );
    }

    private validateItemPlacement(height: number, startpoints: number, itemCount: number, errors: string[]) {
        if (height === SMALL_MAP_SIZE) {
<<<<<<< HEAD:server/app/services/games.service.ts
            if (startpoints !== SMALL_MAP_STARTPOINTS) {
                errors.push('Vous devez placer deux points de départ dans une carte 10x10');
            }
            if (itemCount !== SMALL_MAP_ITEMS) {
                errors.push('Vous devez placer deux objets dans une carte 10x10');
            }
        } else if (height === MEDIUM_MAP_SIZE) {
            if (startpoints !== MEDIUM_MAP_STARTPOINTS) {
                errors.push('Vous devez placer quatre points de départ dans une carte 15x15');
            }
            if (itemCount !== MEDIUM_MAP_ITEMS) {
                errors.push('Vous devez placer quatre objets dans une carte 15x15');
            }
        } else {
            if (startpoints !== LARGE_MAP_STARTPOINTS) {
                errors.push('Vous devez placer six points de départ dans une carte 20x20');
            }
            if (itemCount !== LARGE_MAP_ITEMS) {
                errors.push('Vous devez placer six objets dans une carte 20x20');
            }
=======
            if (startpoints !== SMALL_MAP_START_POINTS)
                return { valid: false, message: 'Vous devez placer deux points de départ dans une carte 10x10' };
            if (itemCount !== SMALL_MAP_ITEMS) return { valid: false, message: 'Vous devez placer deux objets dans une carte 10x10' };
        } else if (height === MEDIUM_MAP_SIZE) {
            if (startpoints !== MEDIUM_MAP_START_POINTS)
                return { valid: false, message: 'Vous devez placer quatre points de départ dans une carte 15x15' };
            if (itemCount !== MEDIUM_MAP_ITEMS) return { valid: false, message: 'Vous devez placer quatre objets dans une carte 15x15' };
        } else {
            if (startpoints !== LARGE_MAP_START_POINTS)
                return { valid: false, message: 'Vous devez placer six points de départ dans une carte 20x20' };
            if (itemCount !== LARGE_MAP_ITEMS) return { valid: false, message: 'Vous devez placer six objets dans une carte 20x20' };
>>>>>>> 6813247 (refactor: All services and components now have their own folder. Character form is now all in english and gamedb.json has been removed.):server/app/services/games-services/games.service.ts
        }
    }

    private findInaccessibleTiles(map: Tile[], mapSize: number): number[][] {
        const directions = [-1, 1, -mapSize, mapSize];
        const visited = new Set<number>();
        const inaccessibleTiles: number[][] = [];

        const startTileIndex = map.findIndex((tile) => tile.type === TileTypes.GENERIC);
        if (startTileIndex === -1) return [];

        const queue: number[] = [startTileIndex];
        visited.add(startTileIndex);

        while (queue.length > 0) {
            const index = queue.shift() as number;

            for (const direction of directions) {
                const neighbor = index + direction;

                if (this.isNeighborValid(index, neighbor, mapSize, map, visited)) {
                    visited.add(neighbor);
                    queue.push(neighbor);
                }
            }
        }

        map.forEach((tile, i) => {
            if (tile.type === TileTypes.GENERIC && !visited.has(i)) {
                inaccessibleTiles.push([tile.position.y, tile.position.x]);
            }
        });

        return inaccessibleTiles;
    }

    private isNeighborValid(index: number, neighbor: number, mapSize: number, map: Tile[], visited: Set<number>): boolean {
        const x = index % mapSize;
        const y = Math.floor(index / mapSize);
        const neighborX = neighbor % mapSize;
        const neighborY = Math.floor(neighbor / mapSize);

        if (Math.abs(x - neighborX) > 1 || Math.abs(y - neighborY) > 1) return false;
        if (neighbor < 0 || neighbor >= map.length || visited.has(neighbor)) return false;
        if (map[neighbor].type === TileTypes.WALL) return false;

        return true;
    }
}
