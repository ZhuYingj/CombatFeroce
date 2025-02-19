import { Game } from '@app/interfaces/game';
import { GameItemTypes } from '@app/interfaces/game-object';
import { Tile, TileTypes } from '@app/interfaces/tile';
import { Service } from 'typedi';
import { DatabaseService } from './database.service';

const SMALL_MAP_SIZE = 10;
const MEDIUM_MAP_SIZE = 15;
const SMALL_MAP_ITEMS = 2;
const MEDIUM_MAP_ITEMS = 4;
const LARGE_MAP_ITEMS = 6;
const SMALL_MAP_STARTPOINTS = 2;
const MEDIUM_MAP_STARTPOINTS = 4;
const LARGE_MAP_STARTPOINTS = 6;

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

    async isValidMap(game: Game) {
        const map = game.map;
        if (!map) return { valid: false, message: 'La carte est manquante' };

        const height = Math.sqrt(map.length);
        const width = height;

        const structureValidation = this.validateMapStructure(game, map, width, height);
        if (!structureValidation.valid) return structureValidation;

        const inaccessibleTiles = this.findInaccessibleTiles(map, width);
        if (inaccessibleTiles.length > 0) {
            return { valid: false, message: `Certaines tuiles sont inaccessibles à cause des murs : ${inaccessibleTiles[0]}` };
        }

        return { valid: true, message: 'La carte est valide' };
    }

    private validateMapStructure(game: Game, map: Tile[], width: number, height: number) {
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

            const doorValidation = this.validateDoorPlacement(map, i, width, height);
            if (!doorValidation.valid) return doorValidation;
        }

        if (terrainCount < (height * width) / 2) {
            return { valid: false, message: 'Au moins 50% de la carte doit être couverte de terrain.', terrainCount };
        }

        if (!hasFlag && game.mode === 'ctf') return { valid: false, message: 'Vous devez placer un drapeau dans un mode CTF' };

        return this.validateItemPlacement(height, startpoints, itemCount);
    }

    private validateDoorPlacement(map: Tile[], index: number, width: number, height: number) {
        const tile = map[index];
        if (tile.type !== TileTypes.DOORCLOSED && tile.type !== TileTypes.DOOROPEN) return { valid: true };

        const x = index % width;
        const y = Math.floor(index / width);

        if (this.isValidHorizontalDoor(map, index, width, height) || this.isValidVerticalDoor(map, index, width, height)) {
            return { valid: true };
        }

        return { valid: false, message: `Porte à la position (${x}, ${y}) n'est pas placée correctement.` };
    }

    private isValidHorizontalDoor(map: Tile[], index: number, width: number, height: number): boolean {
        const x = index % width;
        const y = Math.floor(index / width);

        return (
            x > 0 &&
            x < width - 1 &&
            map[index - 1].type === TileTypes.WALL &&
            map[index + 1].type === TileTypes.WALL &&
            y > 0 &&
            y < height - 1 &&
            map[index - width].type === TileTypes.GENERIC &&
            map[index + width].type === TileTypes.GENERIC
        );
    }

    private isValidVerticalDoor(map: Tile[], index: number, width: number, height: number): boolean {
        const x = index % width;
        const y = Math.floor(index / width);

        return (
            y > 0 &&
            y < height - 1 &&
            map[index - width].type === TileTypes.WALL &&
            map[index + width].type === TileTypes.WALL &&
            x > 0 &&
            x < width - 1 &&
            map[index - 1].type === TileTypes.GENERIC &&
            map[index + 1].type === TileTypes.GENERIC
        );
    }

    private validateItemPlacement(height: number, startpoints: number, itemCount: number) {
        if (height === SMALL_MAP_SIZE) {
            if (startpoints !== SMALL_MAP_STARTPOINTS)
                return { valid: false, message: 'Vous devez placer deux points de départ dans une carte 10x10' };
            if (itemCount !== SMALL_MAP_ITEMS) return { valid: false, message: 'Vous devez placer deux objets dans une carte 10x10' };
        } else if (height === MEDIUM_MAP_SIZE) {
            if (startpoints !== MEDIUM_MAP_STARTPOINTS)
                return { valid: false, message: 'Vous devez placer quatre points de départ dans une carte 15x15' };
            if (itemCount !== MEDIUM_MAP_ITEMS) return { valid: false, message: 'Vous devez placer quatre objets dans une carte 15x15' };
        } else {
            if (startpoints !== LARGE_MAP_STARTPOINTS)
                return { valid: false, message: 'Vous devez placer six points de départ dans une carte 20x20' };
            if (itemCount !== LARGE_MAP_ITEMS) return { valid: false, message: 'Vous devez placer six objets dans une carte 20x20' };
        }
        return { valid: true };
    }

    private findInaccessibleTiles(map: Tile[], width: number): number[][] {
        const directions = [-1, 1, -width, width];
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

                if (this.isNeighborValid(index, neighbor, width, map, visited)) {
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

    private isNeighborValid(index: number, neighbor: number, width: number, map: Tile[], visited: Set<number>): boolean {
        const x = index % width;
        const y = Math.floor(index / width);
        const neighborX = neighbor % width;
        const neighborY = Math.floor(neighbor / width);

        if (Math.abs(x - neighborX) > 1 || Math.abs(y - neighborY) > 1) return false;
        if (neighbor < 0 || neighbor >= map.length || visited.has(neighbor)) return false;
        if (map[neighbor].type === TileTypes.WALL) return false;

        return true;
    }
}
