import { Game } from '../../../../LOG2990-310/client/src/app/interfaces/game';
//import { Game } from '@app/interfaces/game';

import { Service } from 'typedi';
import { DatabaseService } from './database';
// import { ObjectId } from 'mongodb';


@Service()
export class GamesService {


    //private DATABASE_NAME: string = 'LOG2990';
    private GAME_LIST_NAME = 'GAMES';

    constructor(private dbService: DatabaseService) {
        this.dbService = dbService;
        this.dbService.start();
    }

    get gamesCollection() {
        return this.dbService.db.collection(this.GAME_LIST_NAME);
    }

    async getAllGames() {
        const items = await this.gamesCollection.find().toArray();
        return items;
    }

    async getGamebyId(gameId: string) {
        const game = await this.gamesCollection.findOne({ id: gameId });
        return game;
    }

    // async getGamebyName(gameName: string) {
    //     const game = await this.gamesCollection.findOne({ name: gameName });
    //     return game;
    // }

    async addGame(game: Game) {
        try {
            const gameExists = await this.getGamebyId(game.id);

            if (gameExists) {
                throw new Error("Game already exists");
            }

            const result = await this.gamesCollection.insertOne(game);
            return result;
        } catch (error) {
            console.error("Error adding game", error);
            return { success: false, error: error.message };
        }
    }

    async deleteGame(gameId: string) {
        try {
            // const game = await this.getGamebyId(gameId);
            // if (!game) {
            //   throw new Error("Game not found");
            // }
            // const objectId = new ObjectId(gameId);
            // console.log("calling with: ", objectId)
            const result = await this.gamesCollection.deleteOne({ id: gameId });
            return result;
        }
        catch (error) {
            console.error("Error deleting game", error);
            // return { success: false, error: error.message };
            return null;

        }
    }

    // async deleteGameByName(gameName: string) {
    //     try {
    //         const game = await this.getGamebyName(gameName);
    //         if (!game) {
    //             throw new Error("Game not found");
    //         }
    //         const result = await this.gamesCollection.deleteOne({ name: gameName });
    //         return result;
    //     }
    //     catch (error) {
    //         console.error("Error deleting game", error);
    //         return null;
    //     }
    // }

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

    async isValidMap(game: Game) {
        const map = game.map;
        if (!map || !map.tiles) return { valid: false, message: "La carte est invalide" };

        let terrainCount = 0;
        let startpoints = 0;
        let hasFlag = false;
        let itemCount = 0;


        for (let y = 0; y < map.height; y++) {
            for (let x = 0; x < map.width; x++) {
                let tile = map.tiles[x][y];

                //checks if 50% of the map is covered in generic tiles 
                if (tile.type === 'generic') terrainCount++;

                //checks if the flag is set 
                if (game.mode === 'ctf' && tile.object && tile.object.type === 'flag') {
                    hasFlag = true;
                }

                //checks if the right ammount of items are placed on the map
                if (tile.object) itemCount++;

                //checks if the doors are well-placed 
                if (tile.type === 'door') {
                    let isValidDoor = false;

                    if (
                        x > 0 && x < map.width - 1 &&
                        map.tiles[y][x - 1]?.type === 'wall' &&
                        map.tiles[y][x + 1]?.type === 'wall' &&
                        y > 0 && y < map.height - 1 &&
                        map.tiles[y - 1]?.[x]?.type === 'generic' &&
                        map.tiles[y + 1]?.[x]?.type === 'generic'
                    ) {
                        isValidDoor = true;
                    }

                    if (
                        y > 0 && y < map.height - 1 &&
                        map.tiles[y - 1]?.[x]?.type === 'wall' &&
                        map.tiles[y + 1]?.[x]?.type === 'wall' &&
                        x > 0 && x < map.width - 1 &&
                        map.tiles[y]?.[x - 1]?.type === 'generic' &&
                        map.tiles[y]?.[x + 1]?.type === 'generic'
                    ) {
                        isValidDoor = true;
                    }

                    if (!isValidDoor)
                        return { valid: false, message: `Porte à la position (${x}, ${y}) n'est pas placé correctement.`, terrainCount };

                }


                //checks if the start points are placed
                if (tile.object?.type === 'startpoint') startpoints++;
            }

        }
        if (terrainCount < (map.height * map.width) / 2) {
            return { valid: false, message: "Au moins 50% de la carte doit etre couverte de terrain. ENLEVEZ DES TUILES TOUT DE SUITES", terrainCount };
        }

        if (!hasFlag && game.mode === "ctf") return { valid: false, message: "Vous devez placer un drapeau dans un mode CTF" };

        // if (map.height == 10) {
        //     if (itemCount !== 2 || startpoints !== 2) {
        //         return { valid: false, message: "Vous devez placer deux points de departs dans une map 10X10" };
        //     }
        // }
        // else if (map.height == 15) {
        //     if (itemCount !== 4 || startpoints !== 4) {
        //         return { valid: false, message: "Vous devez placer quatre points de departs dans une map 15X15" };
        //     }
        // }
        // else {
        //     if (itemCount !== 6 || startpoints !== 6) {
        //         return { valid: false, message: "Vous devez placer six points de departs dans une map 20X20" };
        //     }
        // }

        return { valid: true, message: "La carte est valide" };
    }

    async updateGame(game: Game) {
        await this.gamesCollection.findOneAndUpdate(
            { id: game.id }, 
            { $set: {
                name: game.name,
                description: game.description,
                lastModified: new Date(),
                imageUrl: game.imageUrl,
                nStartPoints: game.nStartPoints,
                map: game.map,
            } });
    }
}
