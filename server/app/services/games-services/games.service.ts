import { DatabaseService } from '@app/services/database-services/database.service';
import { GameItemTypes } from '@common/enums/game-item-types';
import { MapSize } from '@common/enums/map-size';
import { TileTypes } from '@common/enums/tile-type';
import { Game } from '@common/interfaces/game';
import { Service } from 'typedi';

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
        return Boolean(result.deletedCount);
    }

    async getAllPublicGames() {
        const items = await this.gamesCollection.find({ isVisible: true }).toArray();
        return items;
    }

    async getGameValidity(gameId: string, isAdmin: boolean) {
        const game = await this.gamesCollection.findOne({ id: gameId });
        return (game && game.isVisible) || isAdmin;
    }

    async updateGameVisibilityById(gameId: string, visibility: Partial<{ [key: string]: boolean }>) {
        const updatedGame = await this.gamesCollection.findOneAndUpdate({ id: gameId }, { $set: visibility }, { returnDocument: 'after' });
        return Boolean(updatedGame);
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
        const mapErrors: string[] = [];
        if (!game.map) {
            mapErrors.push('La carte est manquante');
            return false;
        }
        this.validateMapStructure(game, mapErrors);
        const inaccessibleTiles = this.findInaccessibleTiles(game);
        if (inaccessibleTiles.length > 0) {
            mapErrors.push(` Certaines tuiles sont inaccessibles à cause des murs : (${inaccessibleTiles[0]})`);
        }

        if (mapErrors.length > 0) {
            errors.push(...mapErrors);
            return false;
        }

        return true;
    }

    private validateMapStructure(game: Game, errors: string[]) {
        let terrainCount = 0;
        let hasFlag = false;
        // let startpoints = 0;
        let itemCount = 0;

        for (let i = 0; i < game.map.length; i++) {
            const tile = game.map[i];

            if (tile.type === TileTypes.GENERIC) terrainCount++;
            if (tile.object && tile.object.type !== GameItemTypes.FLAG && tile.object.type !== GameItemTypes.STARTPOINT) itemCount++;
            if (game.mode === 'ctf' && tile.object?.type === GameItemTypes.FLAG) hasFlag = true;
            if (tile.object?.type === GameItemTypes.STARTPOINT) game.nStartPoints++;

            this.validateDoorPlacement(game, i, errors);
        }

        if (terrainCount < (game.size * game.size) / 2) {
            errors.push('Au moins 50% de la carte doit être couverte de terrain');
        }

        if (!hasFlag && game.mode === 'ctf') {
            errors.push('Vous devez placer un drapeau dans un mode CTF');
        }

        return this.validateItemPlacement(game, itemCount, errors);
    }

    private validateDoorPlacement(game: Game, index: number, errors: string[]) {
        const tile = game.map[index];
        if (tile.type !== TileTypes.DOOR_CLOSED && tile.type !== TileTypes.DOOR_OPEN) return true;

        const x = index % game.size;
        const y = Math.floor(index / game.size);

        if (this.isValidHorizontalDoor(game, index) || this.isValidVerticalDoor(game, index)) {
            return true;
        }

        errors.push(`Porte à la position (${x}, ${y}) n'est pas placée correctement`);
        return false;
    }

    private isValidHorizontalDoor(game: Game, index: number): boolean {
        const x = index % game.size;
        const y = Math.floor(index / game.size);

        return (
            this.isWithinBounds(x, game.size) &&
            this.isWithinBounds(y, game.size) &&
            this.isWall(index - 1, game) &&
            this.isWall(index + 1, game) &&
            this.isGeneric(index - game.size, game) &&
            this.isGeneric(index + game.size, game)
        );
    }

    private isValidVerticalDoor(game: Game, index: number): boolean {
        const x = index % game.size;
        const y = Math.floor(index / game.size);

        return (
            this.isWithinBounds(y, game.size) &&
            this.isWithinBounds(x, game.size) &&
            this.isWall(index - game.size, game) &&
            this.isWall(index + game.size, game) &&
            this.isGeneric(index - 1, game) &&
            this.isGeneric(index + 1, game)
        );
    }

    private isWithinBounds(coord: number, limit: number) {
        return coord > 0 && coord < limit - 1;
    }

    private isWall(i: number, game: Game) {
        return game.map[i].type === TileTypes.WALL;
    }

    private isGeneric(i: number, game: Game) {
        return game.map[i].type === TileTypes.GENERIC;
    }

    private validateItemPlacement(game: Game, itemCount: number, errors: string[]) {
        if (game.size === MapSize.SMALL) {
            if (game.nStartPoints !== SMALL_MAP_START_POINTS) {
                errors.push('Vous devez placer deux points de départ dans une carte 10x10');
            }
            if (itemCount !== SMALL_MAP_ITEMS) {
                errors.push('Vous devez placer deux objets dans une carte 10x10');
            }
        } else if (game.size === MapSize.MEDIUM) {
            if (game.nStartPoints !== MEDIUM_MAP_START_POINTS) {
                errors.push('Vous devez placer quatre points de départ dans une carte 15x15');
            }
            if (itemCount !== MEDIUM_MAP_ITEMS) {
                errors.push('Vous devez placer quatre objets dans une carte 15x15');
            }
        } else {
            if (game.nStartPoints !== LARGE_MAP_START_POINTS) {
                errors.push('Vous devez placer six points de départ dans une carte 20x20');
            }
            if (itemCount !== LARGE_MAP_ITEMS) {
                errors.push('Vous devez placer six objets dans une carte 20x20');
            }
        }
    }

    private findInaccessibleTiles(game: Game): number[][] {
        const directions = [-1, 1, -game.size, game.size];
        const visited = new Set<number>();
        const inaccessibleTiles: number[][] = [];

        const startTileIndex = game.map.findIndex((tile) => tile.type === TileTypes.GENERIC);
        if (startTileIndex === -1) return [];

        const queue: number[] = [startTileIndex];
        visited.add(startTileIndex);

        while (queue.length > 0) {
            const index = queue.shift() as number;

            for (const direction of directions) {
                const neighbor = index + direction;

                if (this.isNeighborValid(index, neighbor, game, visited)) {
                    visited.add(neighbor);
                    queue.push(neighbor);
                }
            }
        }

        game.map.forEach((tile, i) => {
            if (tile.type === TileTypes.GENERIC && !visited.has(i)) {
                inaccessibleTiles.push([tile.position.y, tile.position.x]);
            }
        });

        return inaccessibleTiles;
    }

    private isNeighborValid(index: number, neighbor: number, game: Game, visited: Set<number>): boolean {
        const x = index % game.size;
        const y = Math.floor(index / game.size);
        const neighborX = neighbor % game.size;
        const neighborY = Math.floor(neighbor / game.size);

        if (Math.abs(x - neighborX) > 1 || Math.abs(y - neighborY) > 1) return false;
        if (neighbor < 0 || neighbor >= game.map.length || visited.has(neighbor)) return false;
        if (game.map[neighbor].type === TileTypes.WALL) return false;

        return true;
    }
}
