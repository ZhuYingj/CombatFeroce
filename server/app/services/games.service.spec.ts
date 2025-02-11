/* eslint-disable no-unused-expressions */
// import * as chai from "chai";
import { expect } from 'chai';
import { describe } from 'mocha';
import { DatabaseServiceMock } from './database.service.mock';
import { Game } from '@app/interfaces/game';
import { Tile, TileTypes } from '@app/interfaces/tile';
import { GamesService } from '@app/services/games.service';
import { GameItemTypes } from '@app/interfaces/GameObject';


describe('GamesService', () => {
    let gamesService: GamesService;
    let dbService: DatabaseServiceMock;
    let testGames: Game[];

    beforeEach(async () => {
        dbService = new DatabaseServiceMock();
        await dbService.start();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        gamesService = new GamesService(dbService as any);
        testGames = [
            {
                id: '1234',
                name: 'Test Game',
                isVisible: true,
                mode: 'classique',
                map: [],
                size: MapSize.SMALL,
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
                size: MapSize.SMALL,
                description: 'New Description',
                imageUrl: 'http://example.com/image.png',
                lastModified: new Date(),
                nStartPoints: 0,
            },
        ];
        await gamesService.gamesCollection.insertMany(testGames);
    });

    afterEach(async () => {
        await dbService.closeConnection();
    });

    it('should get all games', async () => {
        const games = await gamesService.getAllGames();
        expect(games).to.be.an('array').that.has.lengthOf(2);
    });

    it('should get a game by id', async () => {
        const game = await gamesService.getGamebyId(testGames[0].id);
        expect(game).to.deep.equal(testGames[0]);
    });

    it('should add a new game', async () => {
        const newGame: Game = {
            id: '91011',
            name: 'Added Game',
            isVisible: true,
            mode: 'classique',
            map: [] as Tile[],
            size: MapSize.SMALL,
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
            size: MapSize.SMALL,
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
        await gamesService.deleteGame(testGames[0].id);
        const game = await gamesService.gamesCollection.findOne({ id: testGames[0].id });
        // eslint-disable-next-line @typescript-eslint/no-unused-expressions
        expect(game).to.be.null;
    });

    it('should not delete a game if id is incorrect', async () => {
        await gamesService.deleteGame('INVALID_ID');
        const game = await gamesService.gamesCollection.findOne({ id: testGames[0].id });
        expect(game).to.not.be.null;
    });

    it('should get all public games', async () => {
        const games = await gamesService.getAllPublicGames();
        expect(games).to.be.an('array').that.has.lengthOf(1);
    });

    it('should get game validity', async () => {
        const game = await gamesService.getGameValidity(testGames[0].id, false);
        // eslint-disable-next-line @typescript-eslint/no-unused-expressions
        expect(game).to.be.true;
    });

    it('should return false if game exists but is not visible and user is not admin', async () => {
        const game = await gamesService.getGameValidity(testGames[1].id, false);
        expect(game).to.be.false;
    });

    it('should update game visibility', async () => {
        const updated = await gamesService.updateGameVisibilityById(testGames[1].id, { isVisible: true });
        // eslint-disable-next-line @typescript-eslint/no-unused-expressions
        expect(updated).to.be.true;
    });

    it('should not update game visibility if game does not exist', async () => {
        const updated = await gamesService.updateGameVisibilityById('fakeID', { isVisible: true });
        // eslint-disable-next-line @typescript-eslint/no-unused-expressions
        expect(updated).to.be.false;
    });

    it('should update a game', async () => {
        const updatedGame: Game = {
            id: testGames[0].id,
            name: 'Updated Game',
            isVisible: true,
            mode: 'classique',
            map: [] as Tile[],
            size: MapSize.SMALL,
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
            size: MapSize.SMALL,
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
