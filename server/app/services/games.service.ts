import { Game } from '@app/interfaces/game';
import { GameItemTypes } from '@app/interfaces/GameObject';
import { TileTypes } from '@app/interfaces/tile';
import { Service } from 'typedi';
import { DatabaseService } from './database';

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
        this.dbService = dbService;
        this.dbService.start();
    }

    get gamesCollection() {
        return this.dbService.db.collection(this.gameListName);
    }

    async getAllGames() {
        return await this.gamesCollection.find().toArray();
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
        try {
            return await this.gamesCollection.deleteOne({ id: gameId });
        } catch (error) {
            return null;
        }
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

    // eslint-disable-next-line complexity
    async isValidMap(game: Game) {
        const map = game.map;
        if (!map) return { valid: false, message: 'La carte est manquante' };

        let terrainCount = 0;
        let hasFlag = false;
        let startpoints = 0;
        let itemCount = 0;

        const height = Math.sqrt(map.length);
        const width = height;

        for (let i = 0; i < map.length; i++) {
            const tile = map[i];

            // checks if 50% of the map is covered in generic tiles
            if (tile.type === TileTypes.GENERIC) terrainCount++;

            // checks if the item count is correct
            if (tile.object && tile.object.type !== GameItemTypes.FLAG && tile.object.type !== GameItemTypes.STARTPOINT) itemCount++;

            // checks if the flag is set
            if (game.mode === 'ctf' && tile.object && tile.object.type === GameItemTypes.FLAG) {
                hasFlag = true;
            }

            // checks if the startpoints are set
            if (tile.object && tile.object.type === GameItemTypes.STARTPOINT) {
                startpoints++;
            }

            if (tile.type === TileTypes.DOORCLOSED || tile.type === TileTypes.DOOROPEN) {
                let isValidDoor = false;
                const x = i % width;
                const y = Math.floor(i / width);

                if (
                    x > 0 &&
                    x < width - 1 &&
                    map[i - 1]?.type === TileTypes.WALL &&
                    map[i + 1]?.type === TileTypes.WALL &&
                    y > 0 &&
                    y < height - 1 &&
                    map[i - width]?.type === TileTypes.GENERIC &&
                    map[i + width]?.type === TileTypes.GENERIC
                ) {
                    isValidDoor = true;
                }

                if (
                    y > 0 &&
                    y < height - 1 &&
                    map[i - width]?.type === TileTypes.WALL &&
                    map[i + width]?.type === TileTypes.WALL &&
                    x > 0 &&
                    x < width - 1 &&
                    map[i - 1]?.type === TileTypes.GENERIC &&
                    map[i + 1]?.type === TileTypes.GENERIC
                ) {
                    isValidDoor = true;
                }

                if (!isValidDoor) return { valid: false, message: `Porte à la position (${x}, ${y}) n'est pas placé correctement.` };
            }
        }

        if (terrainCount < (height * width) / 2) {
            return { valid: false, message: 'Au moins 50% de la carte doit etre couverte de terrain.', terrainCount };
        }

        if (!hasFlag && game.mode === 'ctf') return { valid: false, message: 'Vous devez placer un drapeau dans un mode CTF' };

        if (height === SMALL_MAP_SIZE) {
            if (startpoints !== SMALL_MAP_STARTPOINTS) {
                return { valid: false, message: 'Vous devez placer deux points de departs dans une map 10X10' };
            } else if (itemCount !== SMALL_MAP_ITEMS) {
                return { valid: false, message: 'Vous devez placer deux objets dans une map 10X10' };
            }
        } else if (height === MEDIUM_MAP_SIZE) {
            if (startpoints !== MEDIUM_MAP_STARTPOINTS) {
                return { valid: false, message: 'Vous devez placer quatre points de departs dans une map 15X15' };
            } else if (itemCount !== MEDIUM_MAP_ITEMS) {
                return { valid: false, message: 'Vous devez placer quatre objets dans une map 15X15' };
            }
        } else {
            if (startpoints !== LARGE_MAP_STARTPOINTS) {
                return { valid: false, message: 'Vous devez placer six points de departs dans une map 20X20' };
            } else if (itemCount !== LARGE_MAP_ITEMS) {
                return { valid: false, message: 'Vous devez placer six objets dans une map 20X20' };
            }
        }

        const visited = new Set<number>();
        const stack = [0];

        const directions = [
            { dx: 1, dy: 0 },
            { dx: -1, dy: 0 },
            { dx: 0, dy: 1 },
            { dx: 0, dy: -1 },
        ];

        while (stack.length > 0) {
            const index = stack.pop();
            if (index === undefined) continue;
            if (visited.has(index)) continue;
            visited.add(index);

            const x = index % width;
            const y = Math.floor(index / width);

            for (const { dx, dy } of directions) {
                const newX = x + dx;
                const newY = y + dy;
                const newIndex = newY * width + newX;

                if (newX >= 0 && newX < width && newY >= 0 && newY < height && !visited.has(newIndex) && map[newIndex].type !== TileTypes.WALL) {
                    stack.push(newIndex);
                }
            }
        }

        for (let i = 0; i < map.length; i++) {
            if (map[i].type === TileTypes.GENERIC && !visited.has(i)) {
                return { valid: false, message: `La tuile de terrain à la position (${i % width}, ${Math.floor(i / width)}) est inaccessible.` };
            }
        }

        return { valid: true, message: 'La carte est valide' };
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
}
