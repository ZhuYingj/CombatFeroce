import { Db, MongoClient } from 'mongodb';
import { Service } from 'typedi';

const DATABASE_CONNECTION_STRING = 'mongodb+srv://nb9:ClLXEGGnUQaU5MLz@cluster0.hxslf.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';
const DATABASE_NAME = 'LOG2990';

@Service()
export class DatabaseService {
    db: Db;
    private client: MongoClient;

    async start() {
        try {
            this.client = await MongoClient.connect(DATABASE_CONNECTION_STRING);
            this.db = this.client.db(DATABASE_NAME);
        } catch (error) {
            throw new Error('Could not connect to database');
        }
    }

    async closeConnection() {
        return this.client.close();
    }
}
