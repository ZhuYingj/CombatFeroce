import { DatabaseService } from '@app/services/database';
import { expect } from 'chai';
import { createStubInstance, SinonStubbedInstance } from 'sinon';
import { MongoClient } from 'mongodb';

describe('DatabaseService', () => {
    let databaseService: DatabaseService;
    let mongoClient: SinonStubbedInstance<MongoClient>;

    beforeEach(async () => {
        mongoClient = createStubInstance(MongoClient);
        databaseService = new DatabaseService();

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        databaseService['client'] = mongoClient;
    });

    it('should start the database connection', async () => {
        await databaseService.start();
        expect(databaseService['client']).to.equals(mongoClient);
    });

    it('should close the database connection', async () => {
        await databaseService.start();
        await databaseService.closeConnection();
        expect(databaseService['client']).to.equals(mongoClient);
    });
});
