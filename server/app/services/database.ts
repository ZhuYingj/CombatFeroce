import { Db, MongoClient } from 'mongodb';
import {Service} from 'typedi';

const DATABASE_CONNECTION_STRING: string = 'mongodb+srv://nb9:ClLXEGGnUQaU5MLz@cluster0.hxslf.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';
const DATABASE_NAME: string = 'LOG2990';
//const GAME_LIST_NAME = 'GAMES';


@Service()
export class DatabaseService {
    getCollection<T>(collectionName: string) {
        throw new Error('Method not implemented.');
    }
    
    public db: Db | null = null;
    private client: MongoClient;
    constructor() {
        
    }
    get database(){
        return this.db;
    }
    

    async start() {
        try {
            this.client = await MongoClient.connect(DATABASE_CONNECTION_STRING);
            this.db = this.client.db(DATABASE_NAME);
            console.log(`Connected to MongoDB: ${DATABASE_NAME}`);
        } catch (error) {
            console.error('Failed to connect to MongoDB:', error);
        }
    }
    async closeConnection(){
        return this.client.close();
    }
}
