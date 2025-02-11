/* eslint-disable no-unused-expressions */
// import * as chai from "chai";
import { expect } from 'chai';
// import chaiAsPromised from "chai-as-promised";
import { describe } from 'mocha';
// import { MongoClient } from "mongodb";
import { DatabaseServiceMock } from './database.service.mock';
// chai.use(chaiAsPromised); // this allows us to test for rejection
import { Game } from '@app/interfaces/game';
import { Tile } from '@app/interfaces/tile';
import { GamesService } from '@app/services/games.service';

describe('GamesService', () => {
    let gamesService: GamesService;
    let dbService: DatabaseServiceMock;
    let testGame: Game[];

    beforeEach(async () => {
        dbService = new DatabaseServiceMock();
        await dbService.start();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        gamesService = new GamesService(dbService as any);
        testGame = [
            {
                id: '1234',
                name: 'Test Game',
                isVisible: true,
                mode: 'classique',
                map: [],
                size: 0,
                description: 'Test Description',
                imageUrl: 'http://example.com/image.png',
                lastModified: new Date(),
                nStartPoints: 0,
            },
            {
                id: '5678',
                name: 'New Game',
                isVisible: false,
                mode: 'classique',
                map: [],
                size: 0,
                description: 'New Description',
                imageUrl: 'http://example.com/image.png',
                lastModified: new Date(),
                nStartPoints: 0,
            },
        ];
        await gamesService.gamesCollection.insertMany(testGame);
    });

    afterEach(async () => {
        await dbService.closeConnection();
    });

    it('should get all games', async () => {
        const games = await gamesService.getAllGames();
        expect(games).to.be.an('array').that.has.lengthOf(2);
    });

    it('should get a game by id', async () => {
        const game = await gamesService.getGamebyId(testGame[0].id);
        expect(game).to.deep.equal(testGame[0]);
    });

    it('should add a new game', async () => {
        const newGame: Game = {
            id: '91011',
            name: 'Added Game',
            isVisible: true,
            mode: 'classique',
            map: [] as Tile[],
            size: 0,
            description: 'Added Description',
            imageUrl: 'http://example.com/image.png',
            lastModified: new Date(),
            nStartPoints: 0,
        };

        await gamesService.addGame(newGame);
        const game = await gamesService.getGamebyId(newGame.id);
        expect(game).to.deep.equal(newGame);
    });

    it('should not add a game that already exists', async () => {
        const existingGame: Game = {
            id: '1234',
            name: 'Duplicate Game',
            isVisible: true,
            mode: 'classique',
            map: [],
            size: 0,
            description: 'Duplicate Description',
            imageUrl: 'http://example.com/image.png',
            lastModified: new Date(),
            nStartPoints: 0,
        };

        const result = await gamesService.addGame(existingGame);
        // eslint-disable-next-line @typescript-eslint/no-unused-expressions
        expect(result).to.be.null;
    });

    it('should delete a game', async () => {
        await gamesService.deleteGame(testGame[0].id);
        const game = await gamesService.gamesCollection.findOne({ id: testGame[0].id });
        // eslint-disable-next-line @typescript-eslint/no-unused-expressions
        expect(game).to.be.null;
    });

    it('should get all public games', async () => {
        const games = await gamesService.getAllPublicGames();
        expect(games).to.be.an('array').that.has.lengthOf(1);
    });

    it('should get game validity', async () => {
        const game = await gamesService.getGameValidity(testGame[0].id, false);
        // eslint-disable-next-line @typescript-eslint/no-unused-expressions
        expect(game).to.be.true;
    });

    it('should update game visibility', async () => {
        const updated = await gamesService.updateGameVisibilityById(testGame[1].id, { isVisible: true });
        // eslint-disable-next-line @typescript-eslint/no-unused-expressions
        expect(updated).to.be.true;
    });

    it('should update a game', async () => {
        const updatedGame: Game = {
            id: testGame[0].id,
            name: 'Updated Game',
            isVisible: true,
            mode: 'classique',
            map: [] as Tile[],
            size: 0,
            description: 'Updated Description',
            imageUrl: 'http://example.com/image.png',
            lastModified: new Date(),
            nStartPoints: 0,
        };

        await gamesService.updateGame(updatedGame);
        const game = await gamesService.getGamebyId(updatedGame.id);
        expect(game.id).to.equal(updatedGame.id);
        expect(game.name).to.equal(updatedGame.name);
    });

    it('should not update a game that does not exist', async () => {
        const updatedGame: Game = {
            id: '9999',
            name: 'Updated Game',
            isVisible: true,
            mode: 'classique',
            map: [] as Tile[],
            size: 0,
            description: 'Updated Description',
            imageUrl: 'http://example.com/image.png',
            lastModified: new Date(),
            nStartPoints: 0,
        };

        await gamesService.updateGame(updatedGame);
        const game = await gamesService.getGamebyId(updatedGame.id);
        // eslint-disable-next-line @typescript-eslint/no-unused-expressions
        expect(game).to.be.null;
    });

});
