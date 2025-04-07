import { Db, MongoClient } from 'mongodb';
import { Service } from 'typedi';
import { environment } from '../../../../client/src/environments/environment';

@Service()
export class DatabaseService {
    db: Db;
    private client: MongoClient;

    async start(url: string = environment.dateBaseUrl): Promise<void> {
        try {
            this.client = new MongoClient(url);
            await this.client.connect();
            this.db = this.client.db(environment.dataBaseName);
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
