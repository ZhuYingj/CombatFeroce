import { Service } from 'typedi';
import { DatabaseService } from './database'; 


@Service()
export class GamesService {
    
    private DATABASE_NAME: string = 'LOG2990';
    private GAME_LIST_NAME = 'GAMES';

  constructor(private readonly databaseService: DatabaseService) {}

  get gamesCollection(){
    return this.databaseService.db.collection(this.GAME_LIST_NAME);
  }  

  async getAllGames() {
    const items = await this.databaseService.db.collection(this.GAME_LIST_NAME).find().toArray();
    return items;      
  }
}
