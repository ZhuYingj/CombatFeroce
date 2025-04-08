// Disable max-lines rule and magic number  for this file because it is a test file
/* eslint-disable max-lines */
/* eslint-disable @typescript-eslint/no-magic-numbers */
import { EXISTING_GAME, NEW_GAME, UPDATED_GAME, UPDATED_GAME_2 } from '@common/constants/mock-games-constants';
import {
    GENERIC_MAP_1,
    GENERIC_MAP_10,
    GENERIC_MAP_11,
    GENERIC_MAP_12,
    GENERIC_MAP_2,
    GENERIC_MAP_3,
    GENERIC_MAP_4,
    GENERIC_MAP_5,
    GENERIC_MAP_6,
    GENERIC_MAP_7,
    GENERIC_MAP_8,
    GENERIC_MAP_9,
    INVALID_CASE_1,
    INVALID_CASE_2,
    INVALID_CASE_3,
    MAP_WITH_FLAGS,
    MAP_WITH_ITEMS,
    MOCK_VALID_MAP_1,
    TEST_MAP,
    VALID_HORIZONTAL_DOOR_MAP,
    VALID_VERTICAL_DOOR_MAP,
} from '@common/constants/mock-map-constants';
import { GameMode } from '@common/enums/game-mode';
import { MapSize } from '@common/enums/map-size';
import { TileTypes } from '@common/enums/tile-type';
import { Game } from '@common/interfaces/game';
import { expect } from 'chai';
import { describe } from 'mocha';
import { Db, MongoClient } from 'mongodb';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { GamesService } from './games.service';

const DATABASE_NAME = 'database';

export class DatabaseServiceMock {
    mongoServer: MongoMemoryServer;
    private db: Db;
    private client: MongoClient;

    get database(): Db {
        return this.db;
    }

    async start(): Promise<MongoClient | null> {
        if (!this.client) {
            this.mongoServer = await MongoMemoryServer.create();
            const mongoUri = this.mongoServer.getUri();
            this.client = new MongoClient(mongoUri);
            await this.client.connect();
            this.db = this.client.db(DATABASE_NAME);
        }

        return this.client;
    }

    async closeConnection(): Promise<void> {
        this.mongoServer.stop({ doCleanup: true });
        if (this.client) {
            return this.client.close();
        } else {
            return Promise.resolve();
        }
    }
}

describe('GamesService', () => {
    let gamesService: GamesService;
    let dbService: DatabaseServiceMock;
    let testGames: Game[];
    let errors: string[];

    beforeEach(async () => {
        dbService = new DatabaseServiceMock();
        await dbService.start();
        /* eslint-disable @typescript-eslint/no-explicit-any */ // pour avoir un dbService mock
        gamesService = new GamesService(dbService as any);
        testGames = [
            {
                id: '1234',
                name: 'Test Game',
                isVisible: true,
                mode: GameMode.Classic,
                map: [],
                size: MapSize.Small,
                description: 'Test Description',
                imageUrl: 'http://example.com/image.png',
                lastModified: new Date(),
                nStartPoints: 0,
            },
            {
                id: '5678',
                name: 'New Game',
                isVisible: false,
                mode: GameMode.Classic,
                map: [],
                size: MapSize.Small,
                description: 'New Description',
                imageUrl: 'http://example.com/image.png',
                lastModified: new Date(),
                nStartPoints: 0,
            },
        ];

        errors = [];
        await gamesService.gamesCollection.insertMany(testGames);
    });

    afterEach(async () => {
        await dbService['client'].close();
        await dbService.closeConnection();
    });

    it('should get all games', async () => {
        const games = await gamesService.getAllGames();
        expect(games).to.be.an('array').that.has.lengthOf(2);
    });

    it('should get a game by id', async () => {
        const game = await gamesService.getGameById(testGames[0].id);
        expect(game).to.deep.equal(testGames[0]);
    });

    it('should get a game by name', async () => {
        const game = await gamesService.getGameByName(testGames[0].name);
        expect(game).to.deep.equal(testGames[0]);
    });

    it('should add a new game', async () => {
        await gamesService.addGame(NEW_GAME);
        const game = await gamesService.getGameById(NEW_GAME.id);
        expect(game).to.deep.equal(NEW_GAME);
    });

    it('should not add a game that already exists', async () => {
        const result = await gamesService.addGame(EXISTING_GAME);
        expect(result).to.be.equal(null);
    });

    it('should delete a game', async () => {
        await gamesService.deleteGame(testGames[0].id);
        const game = await gamesService.gamesCollection.findOne({ id: testGames[0].id });
        expect(game).to.be.equal(null);
    });

    it('should not delete a game if id is incorrect', async () => {
        await gamesService.deleteGame('INVALID_ID');
        const game = await gamesService.gamesCollection.findOne({ id: testGames[0].id });
        expect(game).to.not.be.equal(null);
    });

    it('should get all public games', async () => {
        const games = await gamesService.getAllPublicGames();
        expect(games).to.be.an('array').that.has.lengthOf(1);
    });

    it('should get game validity', async () => {
        const game = await gamesService.getGameValidity(testGames[0].id, false);
        expect(game).to.be.equal(true);
    });

    it('should return false if game exists but is not visible and user is not admin', async () => {
        const game = await gamesService.getGameValidity(testGames[1].id, false);
        expect(game).to.be.equal(false);
    });

    it('should update game visibility', async () => {
        const updated = await gamesService.updateGameVisibilityById(testGames[1].id, { isVisible: true });
        expect(updated).to.be.equal(true);
    });

    it('should not update game visibility if game does not exist', async () => {
        const updated = await gamesService.updateGameVisibilityById('fakeID', { isVisible: true });
        expect(updated).to.be.equal(false);
    });

    it('should update a game', async () => {
        await gamesService.updateGame(UPDATED_GAME);
        const game = await gamesService.getGameById(UPDATED_GAME.id);
        expect(game.id).to.equal(UPDATED_GAME.id);
        expect(game.name).to.equal(UPDATED_GAME.name);
    });

    it('should not update a game that does not exist', async () => {
        await gamesService.updateGame(UPDATED_GAME_2);
        const game = await gamesService.getGameById(UPDATED_GAME_2.id);
        expect(game).to.be.equal(null);
    });

    describe('isValidMap', () => {
        it('should return false if map is missing', async () => {
            testGames[0].map = null;
            const game = await gamesService.isValidMap(testGames[0], errors);
            expect(game).to.be.equal(false);
        });

        it('should return invalid if findInaccessibleTiles method finds inaccessible Generic tiles', async () => {
            gamesService['findInaccessibleTiles'] = () => [[1, 1]];
            const result = await gamesService.isValidMap(testGames[0], errors);
            expect(result).to.be.equal(false);
            expect(errors.length).to.not.be.equal(0);
        });

        it('should return true if the map meets all conditions', async () => {
            gamesService['validateMapStructure'] = () => ({ valid: true });
            gamesService['findInaccessibleTiles'] = () => [];
            const result = await gamesService.isValidMap(testGames[0], errors);
            expect(result).to.be.equal(true);
        });
    });

    describe('validateMapStructure', () => {
        beforeEach(() => {
            testGames[0].map = MOCK_VALID_MAP_1;
            gamesService['validateDoorPlacement'] = () => true;
        });

        it('should count items correctly excluding flags and startpoints', async () => {
            testGames[0].map = MAP_WITH_ITEMS;
            gamesService['validateMapStructure'](testGames[0], errors);
            expect(errors.length).to.be.equal(2);
        });

        it('should set hasFlag to true if a flag is present in Ctf mode', async () => {
            testGames[0].mode = GameMode.Ctf;
            testGames[0].map = MAP_WITH_FLAGS;
            gamesService['validateMapStructure'](testGames[0], errors);
            expect(errors).to.not.include('Vous devez placer un drapeau dans un mode Ctf');
        });

        it('should return false if missing flag with a validmap', async () => {
            testGames[0].mode = GameMode.Ctf;
            gamesService['validateMapStructure'](testGames[0], errors);
            expect(errors).to.include('Vous devez placer un drapeau dans un mode Ctf');
        });
        it('should have errors if less than 50% of the map is covered with terrain', async () => {
            testGames[0].map[1].type = TileTypes.Ice;
            testGames[0].map[1].type = TileTypes.Water;
            gamesService['validateMapStructure'](testGames[0], errors);
            expect(errors).to.include('Au moins 50% de la carte doit être couverte de terrain');
        });
    });

    describe('validateDoorPlacement', async () => {
        beforeEach(() => {
            testGames[0].map = TEST_MAP;
        });

        it('should return valid if the tile is not a door', () => {
            const result = gamesService['validateDoorPlacement'](testGames[0], 0, errors);
            expect(result).to.be.equal(true);
        });

        it('should return valid for correctly placed horizontal doors', () => {
            gamesService['isValidHorizontalDoor'] = () => true;
            const result = gamesService['validateDoorPlacement'](testGames[0], 1, errors);
            expect(result).to.be.equal(true);
        });
        it('should return valid for correctly placed vertical doors', () => {
            gamesService['isValidVerticalDoor'] = () => true;
            const result = gamesService['validateDoorPlacement'](testGames[0], 1, errors);
            expect(result).to.be.equal(true);
        });
        it('should return invalid for incorrectly placed doors', () => {
            gamesService['isValidVerticalDoor'] = () => false;
            gamesService['isValidHorizontalDoor'] = () => false;

            const result = gamesService['validateDoorPlacement'](testGames[0], 1, errors);
            expect(result).to.be.equal(false);
            expect(errors.length).to.not.be.equal(0);
        });
    });
    describe('isValidDoor', () => {
        beforeEach(() => {
            testGames[0].size = 3 as MapSize;
        });

        it('should return true for a valid horizontal door placement', () => {
            const index = 4;
            testGames[0].map = VALID_HORIZONTAL_DOOR_MAP;
            const result = gamesService['isValidHorizontalDoor'](testGames[0], index) || gamesService['isValidVerticalDoor'](testGames[0], index);
            expect(result).to.be.equal(true);
        });

        it('should return true for a valid vertical door placement', () => {
            const index = 4;
            testGames[0].map = VALID_VERTICAL_DOOR_MAP;
            const result = gamesService['isValidHorizontalDoor'](testGames[0], index) || gamesService['isValidVerticalDoor'](testGames[0], index);
            expect(result).to.be.equal(true);
        });

        it('should return false if vertically placed door has a wall horizontally', () => {
            const index = 4;
            testGames[0].map = INVALID_CASE_1;
            let result = gamesService['isValidVerticalDoor'](testGames[0], index);
            expect(result).to.be.equal(false);
            INVALID_CASE_1[3].type = TileTypes.Generic;
            INVALID_CASE_1[5].type = TileTypes.Wall;
            result = gamesService['isValidVerticalDoor'](testGames[0], index);
            expect(result).to.be.equal(false);
        });

        it('should return false if horizontal placed door has a wall vertically', () => {
            const index = 4;
            testGames[0].map = INVALID_CASE_2;
            let result = gamesService['isValidHorizontalDoor'](testGames[0], index);
            expect(result).to.be.equal(false);
            INVALID_CASE_1[1].type = TileTypes.Generic;
            INVALID_CASE_1[7].type = TileTypes.Wall;
            result = gamesService['isValidHorizontalDoor'](testGames[0], index);
            expect(result).to.be.equal(false);
        });

        it('should return false if door is placed on side horizontally', () => {
            const index = 1;
            testGames[0].map = INVALID_CASE_3;
            const result = gamesService['isValidHorizontalDoor'](testGames[0], index);
            expect(result).to.be.equal(false);
        });

        it('should return false if door is placed on side vertically', () => {
            const index = 3;
            testGames[0].map = INVALID_CASE_3;
            const result = gamesService['isValidVerticalDoor'](testGames[0], index);
            expect(result).to.be.equal(false);
        });
    });

    describe('validateItemPlacement', () => {
        it('should return valid for correct placements on a small map', () => {
            testGames[0].nStartPoints = 2;
            gamesService['validateItemPlacement'](testGames[0], 2, errors);
            expect(errors.length).to.be.equal(0);
        });

        it('should return error if small map has incorrect startpoints', () => {
            testGames[0].nStartPoints = 1;
            gamesService['validateItemPlacement'](testGames[0], 2, errors);
            expect(errors).to.include('Vous devez placer deux points de départ dans une carte 10x10');
            testGames[0].nStartPoints = 3;
            gamesService['validateItemPlacement'](testGames[0], 2, errors);
            expect(errors).to.include('Vous devez placer deux points de départ dans une carte 10x10');
        });

        it('should return error if small map has incorrect items', () => {
            testGames[0].nStartPoints = 2;
            gamesService['validateItemPlacement'](testGames[0], 1, errors);
            expect(errors).to.include('Vous devez placer deux objets dans une carte 10x10');
            gamesService['validateItemPlacement'](testGames[0], 3, errors);
            expect(errors).to.include('Vous devez placer deux objets dans une carte 10x10');
        });

        it('should return valid for correct placements on a medium map', () => {
            testGames[0].size = MapSize.Medium;
            testGames[0].nStartPoints = 4;
            gamesService['validateItemPlacement'](testGames[0], 4, errors);
            expect(errors.length).to.be.equal(0);
        });

        it('should return error if medium map has incorrect startpoints', () => {
            testGames[0].size = MapSize.Medium;
            testGames[0].nStartPoints = 3;
            gamesService['validateItemPlacement'](testGames[0], 4, errors);
            expect(errors).to.include('Vous devez placer quatre points de départ dans une carte 15x15');
            testGames[0].nStartPoints = 5;

            gamesService['validateItemPlacement'](testGames[0], 4, errors);
            expect(errors).to.include('Vous devez placer quatre points de départ dans une carte 15x15');
        });

        it('should return error if medium map has incorrect items', () => {
            testGames[0].size = MapSize.Medium;
            testGames[0].nStartPoints = 4;
            gamesService['validateItemPlacement'](testGames[0], 3, errors);
            expect(errors).to.include('Vous devez placer quatre objets dans une carte 15x15');
            gamesService['validateItemPlacement'](testGames[0], 5, errors);
            expect(errors).to.include('Vous devez placer quatre objets dans une carte 15x15');
        });

        it('should return valid for correct placements on a large map', () => {
            testGames[0].size = MapSize.Large;
            testGames[0].nStartPoints = 6;
            gamesService['validateItemPlacement'](testGames[0], 6, errors);
            expect(errors.length).to.be.equal(0);
        });

        it('should return error if large map has incorrect startpoints', () => {
            testGames[0].size = MapSize.Large;
            testGames[0].nStartPoints = 5;
            gamesService['validateItemPlacement'](testGames[0], 6, errors);
            expect(errors).to.include('Vous devez placer six points de départ dans une carte 20x20');
            testGames[0].nStartPoints = 7;
            gamesService['validateItemPlacement'](testGames[0], 6, errors);
            expect(errors).to.include('Vous devez placer six points de départ dans une carte 20x20');
        });

        it('should return error if large map has incorrect items', () => {
            testGames[0].size = MapSize.Large;
            testGames[0].nStartPoints = 6;
            gamesService['validateItemPlacement'](testGames[0], 5, errors);
            expect(errors).to.include('Vous devez placer six objets dans une carte 20x20');
            gamesService['validateItemPlacement'](testGames[0], 7, errors);
            expect(errors).to.include('Vous devez placer six objets dans une carte 20x20');
        });
    });

    describe('findInaccessibleTiles', () => {
        it('should return an empty array if all Generic tiles are accessible', () => {
            testGames[0].map = GENERIC_MAP_1;
            testGames[0].size = 3 as MapSize;

            const result = gamesService['findInaccessibleTiles'](testGames[0]);
            expect(result).to.deep.equal([]);
        });

        it('should return an array of inaccessible Generic tiles', () => {
            testGames[0].map = GENERIC_MAP_2;
            testGames[0].size = 3 as MapSize;
            let result = gamesService['findInaccessibleTiles'](testGames[0]);
            expect(result.length).to.be.above(0);
            testGames[0].map = GENERIC_MAP_3;
            testGames[0].size = 3 as MapSize;
            result = gamesService['findInaccessibleTiles'](testGames[0]);
            expect(result.length).to.be.above(0);
        });

        it('should return an empty array if there are no Generic tiles', () => {
            testGames[0].map = GENERIC_MAP_4;
            testGames[0].size = 3 as MapSize;
            const result = gamesService['findInaccessibleTiles'](testGames[0]);
            expect(result).to.deep.equal([]);
        });
    });

    describe('isValidHorizontalDoor', () => {
        it('should return true for a valid vertical door placement', () => {
            const index = 4;
            testGames[0].map = GENERIC_MAP_5;
            testGames[0].size = 3 as MapSize;
            const result = gamesService['isValidVerticalDoor'](testGames[0], index);
            expect(result).to.be.equal(true);
        });

        it('should return false if door is on the edge', () => {
            const index = 1;
            testGames[0].map = GENERIC_MAP_6;
            testGames[0].size = 3 as MapSize;
            const result = gamesService['isValidHorizontalDoor'](testGames[0], index);
            expect(result).to.be.equal(false);
        });

        it('should return false if adjacent tiles are not walls', () => {
            const index = 4;
            testGames[0].map = GENERIC_MAP_7;
            testGames[0].size = 3 as MapSize;
            const result = gamesService['isValidHorizontalDoor'](testGames[0], index);
            expect(result).to.be.equal(false);
        });

        it('should return false if tiles above and below are not Generic', () => {
            const index = 4;
            testGames[0].map = GENERIC_MAP_8;
            testGames[0].size = 3 as MapSize;
            const result = gamesService['isValidHorizontalDoor'](testGames[0], index);
            expect(result).to.be.equal(false);
        });
    });

    describe('isValidVerticalDoor', () => {
        it('should return true for a valid horizontal door placement', () => {
            const index = 4;
            testGames[0].map = GENERIC_MAP_9;
            testGames[0].size = 3 as MapSize;
            const result = gamesService['isValidHorizontalDoor'](testGames[0], index);
            expect(result).to.be.equal(true);
        });

        it('should return false if door is on the edge', () => {
            const index = 1;
            testGames[0].map = GENERIC_MAP_10;
            testGames[0].size = 3 as MapSize;

            const result = gamesService['isValidVerticalDoor'](testGames[0], index);
            expect(result).to.be.equal(false);
        });

        it('should return false if adjacent tiles are not walls', () => {
            const index = 4;
            testGames[0].map = GENERIC_MAP_11;
            testGames[0].size = 3 as MapSize;
            const result = gamesService['isValidVerticalDoor'](testGames[0], index);
            expect(result).to.be.equal(false);
        });

        it('should return false if tiles to the left and right are not Generic', () => {
            const index = 4;
            testGames[0].map = GENERIC_MAP_12;
            testGames[0].size = 3 as MapSize;
            const result = gamesService['isValidVerticalDoor'](testGames[0], index);
            expect(result).to.be.equal(false);
        });
    });
});
