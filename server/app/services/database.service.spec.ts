import { fail } from "assert";
// import * as chai from 'chai';
import { expect } from 'chai';
// import chaiAsPromised from 'chai-as-promised';
import { describe } from 'mocha';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { DatabaseService } from './database.service';
// chai.use(chaiAsPromised); // this allows us to test for rejection

describe('DatabaseService', () => {
    let databaseService: DatabaseService;
    let mongoServer: MongoMemoryServer;

    beforeEach(async () => {
        databaseService = new DatabaseService();
        mongoServer = await MongoMemoryServer.create();

        process.env.DATABASE_NAME = 'LOG2990';
        process.env.DATABASE = 'GAMES';
    });

    afterEach(async () => {
        mongoServer.stop({doCleanup : true})

        if (databaseService['client']) {
            await databaseService['client'].close();
        }
    });

    it('should connect to the database when start is called', async () => {
        const mongoUri = mongoServer.getUri();
        await databaseService.start(mongoUri);
        expect(databaseService['client']).to.not.be.undefined;
        expect(databaseService.db.databaseName).to.equal('LOG2990');
    });

    it('should throw an error if the connection fails', async () => {
        try {
            await databaseService.start("Wrong URL");
            fail();
        } catch {
            expect(databaseService['client']).to.be.undefined;
        }
    });

    it('should close the connection when closeConnection is called', async () => {
        const mongoUri = mongoServer.getUri();
        await databaseService.start(mongoUri);
        await databaseService.closeConnection();
        expect(databaseService['client']).to.be.undefined;
    });

});
