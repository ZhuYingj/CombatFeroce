import { Db, MongoClient } from 'mongodb';
import { Service } from 'typedi';

const DATABASE_URL = 'mongodb+srv://nb9:ClLXEGGnUQaU5MLz@cluster0.hxslf.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';
const DATABASE_NAME = 'LOG2990';

@Service()
export class DatabaseService {
    db: Db;
    private client: MongoClient;

    async start(url: string = DATABASE_URL!): Promise<void> {
        try {
            this.client = new MongoClient(url);
            await this.client.connect();
            this.db = this.client.db(DATABASE_NAME);
        } catch (error) {
            throw new Error('Could not connect to database');
        }
    }

    async closeConnection(): Promise<void> {
        if (this.client) {
            await this.client.close();
            this.client = undefined;
        }
    }
}
