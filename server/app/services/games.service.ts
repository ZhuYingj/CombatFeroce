import { Service } from 'typedi';
import { DatabaseService } from './database';

@Service()
export class GamesService {
    // private DATABASE_NAME: string = 'LOG2990';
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

    async getAllPublicGames() {
        const items = await this.dbService.db.collection(this.GAME_LIST_NAME).find({ isVisible: true }).toArray();
        return items;
    }

    async getGameValidity(gameId: string) {
        const game = await this.dbService.db.collection(this.GAME_LIST_NAME).findOne({ id: gameId });
        return game && game.isVisible ? true : false;
    }
}
