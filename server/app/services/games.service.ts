import { Service } from 'typedi';
import { DatabaseService } from './database'; 
import { ObjectId } from 'mongodb';


@Service()
export class GamesService {
    
    
    //private DATABASE_NAME: string = 'LOG2990';
    private GAME_LIST_NAME = 'GAMES';

    constructor(private dbService : DatabaseService) {
        this.dbService=dbService;
        this.dbService.start();
    }

    get gamesCollection(){
        return this.dbService.db.collection(this.GAME_LIST_NAME);
    }  

    async getAllGames() {
        const items = await this.dbService.db.collection(this.GAME_LIST_NAME).find().toArray();
        return items;      
    }

    async getGamebyId(gameId:string){
        const objectId = new ObjectId(gameId);
        const game = await this.gamesCollection.findOne({ _id: objectId });
        return game; 
    }

    async deleteGame(id: string) {
        try {
            const game = await this.getGamebyId(id);
            if (game) {
              throw new Error("Game not found");
            }
            const objectId = new ObjectId(id);
            console.log("calling with: ", objectId)
            const result = await this.gamesCollection.deleteOne({ _id: objectId });
            return result;
        } 
          catch(error) {
            console.error("Error deleting reservation",error);
            return { success: false, error: error.message };
        }
    }

}
