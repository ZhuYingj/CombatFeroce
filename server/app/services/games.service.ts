import { Game } from '@app/interfaces/game';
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
        const items = await this.dbService.db.collection(this.GAME_LIST_NAME).find().toArray();
        return items;
    }

    async getGamebyId(gameId: string) {
        // const objectId = new ObjectId(gameId);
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
        const items = await this.dbService.db.collection(this.GAME_LIST_NAME).find({ isVisible: true }).toArray();
        return items;
    }

    async getGameValidity(gameId: string, isAdmin: boolean) {
        const game = await this.dbService.db.collection(this.GAME_LIST_NAME).findOne({ id: gameId });
        return (game && game.isVisible) || isAdmin ? true : false;
    }

    async updateGameVisibilityById(gameId: string, visibility: Partial<{ [key: string]: boolean }>) {
        const updatedGame = await this.dbService.db.collection(this.GAME_LIST_NAME).findOneAndUpdate({ id: gameId }, visibility, { returnDocument: 'after' })
        return updatedGame.value ? true : false;
    }
}
