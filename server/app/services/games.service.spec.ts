/* eslint-disable max-lines */
/* eslint-disable @typescript-eslint/no-magic-numbers */
import { Game, MapSize } from '@app/interfaces/game';
import { GameItemTypes } from '@app/interfaces/game-object';
import { Tile, TileTypes } from '@app/interfaces/tile';
import { GamesService } from '@app/services/games.service';
import { expect } from 'chai';
import { describe } from 'mocha';
import { Db, MongoClient } from 'mongodb';
import { MongoMemoryServer } from 'mongodb-memory-server';

const DATABASE_NAME = 'database';
const SMALL_SIZE = 3;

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
        await dbService['client'].close();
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

    it('should get a game by name', async () => {
        const game = await gamesService.getGameByName(testGames[0].name);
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
        // eslint-disable-next-line @typescript-eslint/no-unused-expressions
        expect(updated).to.be.equal(true);
    });

    it('should not update game visibility if game does not exist', async () => {
        const updated = await gamesService.updateGameVisibilityById('fakeID', { isVisible: true });
        // eslint-disable-next-line @typescript-eslint/no-unused-expressions
        expect(updated).to.be.equal(false);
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
        expect(game).to.be.equal(null);
    });

    describe('isValidMap', () => {
        it('should return false if map is missing', async () => {
            testGames[0].map = null;
            const game = await gamesService.isValidMap(testGames[0]);
            expect(game.valid).to.be.equal(false);
            expect(game.message).to.equal('La carte est manquante');
        });

        it('should return invalid if structureValidationStub method is invalid', async () => {
            const structureValidationStub = { valid: false, message: 'Invalid structure' };
            gamesService['validateMapStructure'] = () => structureValidationStub;
            const game = await gamesService.isValidMap(testGames[0]);
            expect(game.valid).to.be.equal(false);
            expect(game.message).to.equal('Invalid structure');
        });

        it('should return invalid if findInaccessibleTiles method finds inaccessible GENERIC tiles', async () => {
            const structureValidationStub = { valid: true };
            gamesService['validateMapStructure'] = () => structureValidationStub;
            gamesService['findInaccessibleTiles'] = () => [[1, 1]];
            const result = await gamesService.isValidMap(testGames[0]);
            expect(result.valid).to.be.equal(false);
            expect(result.message).to.equal('Certaines tuiles sont inaccessibles à cause des murs : 1,1');
        });

        it('should return valid if the map meets all conditions', async () => {
            gamesService['validateMapStructure'] = () => ({ valid: true });
            gamesService['findInaccessibleTiles'] = () => [];
            const result = await gamesService.isValidMap(testGames[0]);
            expect(result.valid).to.be.equal(true);
            expect(result.message).to.equal('La carte est valide');
        });
    });

    describe('validateMapStructure', () => {
        let validMap: Tile[];
        let invalidMap: Tile[];
        beforeEach(() => {
            validMap = [
                { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
                { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
                { type: TileTypes.GENERIC, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
                {
                    type: TileTypes.GENERIC,
                    position: { x: 1, y: 1 },
                    hasObject: true,
                    object: {
                        type: GameItemTypes.STARTPOINT,
                        id: 0,
                        name: '',
                        description: '',
                        imagePath: '',
                    },
                    image: '',
                    id: '1;1',
                },
            ];
            invalidMap = [
                { type: TileTypes.WALL, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
                { type: TileTypes.WALL, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
                {
                    type: TileTypes.WALL,
                    position: { x: 1, y: 0 },
                    hasObject: true,
                    object: {
                        type: GameItemTypes.CONDITION,
                        id: 0,
                        name: '',
                        description: '',
                        imagePath: '',
                    },
                    image: '',
                    id: '1;0',
                },
                {
                    type: TileTypes.GENERIC,
                    position: { x: 1, y: 1 },
                    hasObject: true,
                    object: {
                        type: GameItemTypes.STARTPOINT,
                        id: 0,
                        name: '',
                        description: '',
                        imagePath: '',
                    },
                    image: '',
                    id: '1;1',
                },
            ];
            gamesService['validateDoorPlacement'] = () => ({ valid: true });
            gamesService['validateItemPlacement'] = () => ({ valid: true });
        });

        it('should return true for a correct map size and coverage', async () => {
            const result = gamesService['validateMapStructure'](testGames[0], validMap, 2, 2);
            expect(result.valid).to.be.equal(true);
        });

        it('should return true for a correct ctf map mode', async () => {
            testGames[0].mode = 'ctf';
            validMap[3].object.type = GameItemTypes.FLAG;
            const result = gamesService['validateMapStructure'](testGames[0], validMap, 2, 2);
            expect(result.valid).to.be.equal(true);
        });

        it('should return false for an incorrect coverage', async () => {
            const result = gamesService['validateMapStructure'](testGames[0], invalidMap, 2, 2);
            expect(result.valid).to.be.equal(false);
            expect(result.message).to.equal('Au moins 50% de la carte doit être couverte de terrain.');
        });

        it('should return false if missing flag with a validmap', async () => {
            testGames[0].mode = 'ctf';
            const result = gamesService['validateMapStructure'](testGames[0], validMap, 2, 2);
            expect(result.valid).to.be.equal(false);
            expect(result.message).to.equal('Vous devez placer un drapeau dans un mode CTF');
        });

        it('should return false if door is placed incorrectly', async () => {
            gamesService['validateDoorPlacement'] = () => ({ valid: false });
            const result = gamesService['validateMapStructure'](testGames[0], validMap, 2, 2);
            expect(result.valid).to.be.equal(false);
        });
    });

    describe('validateDoorPlacement', async () => {
        let map: Tile[];
        let width: number;
        let height: number;
        beforeEach(() => {
            width = SMALL_SIZE;
            height = SMALL_SIZE;
            map = [
                { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
                { type: TileTypes.DOOROPEN, position: { x: 1, y: 0 }, hasObject: true, image: '', id: '1;0' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
                { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
                { type: TileTypes.GENERIC, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
                { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
                { type: TileTypes.GENERIC, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
            ];
        });
        it('should return valid if the tile is not a door', () => {
            const result = gamesService['validateDoorPlacement'](map, 0, width, height);
            expect(result.valid).to.be.equal(true);
        });
        it('should return valid for correctly placed horizontal doors', () => {
            gamesService['isValidHorizontalDoor'] = () => true;
            const result = gamesService['validateDoorPlacement'](map, 1, width, height);
            expect(result.valid).to.be.equal(true);
        });
        it('should return valid for correctly placed vertical doors', () => {
            gamesService['isValidVerticalDoor'] = () => true;
            const result = gamesService['validateDoorPlacement'](map, 1, width, height);
            expect(result.valid).to.be.equal(true);
        });
        it('should return invalid for incorrectly placed doors', () => {
            gamesService['isValidVerticalDoor'] = () => false;
            gamesService['isValidHorizontalDoor'] = () => false;

            const result = gamesService['validateDoorPlacement'](map, 1, width, height);
            expect(result.valid).to.be.equal(false);
            expect(result.message).to.equal("Porte à la position (1, 0) n'est pas placée correctement.");
        });
    });
    describe('isValidDoor', () => {
        let width: number;
        let height: number;

        beforeEach(() => {
            width = SMALL_SIZE;
            height = SMALL_SIZE;
        });
        const validHorizontalDoorMap = [
            { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
            { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
            { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
            { type: TileTypes.WALL, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
            { type: TileTypes.DOOROPEN, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
            { type: TileTypes.WALL, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
            { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
            { type: TileTypes.GENERIC, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
            { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
        ];
        const validVerticalDoorMap = [
            { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
            { type: TileTypes.WALL, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
            { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
            { type: TileTypes.GENERIC, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
            { type: TileTypes.DOOROPEN, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
            { type: TileTypes.GENERIC, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
            { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
            { type: TileTypes.WALL, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
            { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
        ];
        const invalidCase1 = [
            { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
            { type: TileTypes.WALL, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
            { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
            { type: TileTypes.WALL, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
            { type: TileTypes.DOOROPEN, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
            { type: TileTypes.GENERIC, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
            { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
            { type: TileTypes.WALL, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
            { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
        ];
        const invalidCase2 = [
            { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
            { type: TileTypes.WALL, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
            { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
            { type: TileTypes.WALL, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
            { type: TileTypes.DOOROPEN, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
            { type: TileTypes.WALL, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
            { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
            { type: TileTypes.GENERIC, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
            { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
        ];
        const invalidCase3 = [
            { type: TileTypes.WALL, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
            { type: TileTypes.DOOROPEN, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
            { type: TileTypes.WALL, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
            { type: TileTypes.GENERIC, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
            { type: TileTypes.GENERIC, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
            { type: TileTypes.GENERIC, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
            { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
            { type: TileTypes.GENERIC, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
            { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
        ];
        const invalidCase4 = [
            { type: TileTypes.WALL, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
            { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
            { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
            { type: TileTypes.DOOROPEN, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
            { type: TileTypes.GENERIC, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
            { type: TileTypes.GENERIC, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
            { type: TileTypes.WALL, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
            { type: TileTypes.GENERIC, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
            { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
        ];

        it('should return true for a valid horizontal door placement', () => {
            const index = 4;
            const result =
                gamesService['isValidHorizontalDoor'](validHorizontalDoorMap, index, width, height) ||
                gamesService['isValidVerticalDoor'](validHorizontalDoorMap, index, width, height);
            expect(result).to.be.equal(true);
        });

        it('should return true for a valid vertical door placement', () => {
            const index = 4;
            const result =
                gamesService['isValidHorizontalDoor'](validVerticalDoorMap, index, width, height) ||
                gamesService['isValidVerticalDoor'](validVerticalDoorMap, index, width, height);
            expect(result).to.be.equal(true);
        });

        it('should return false if vertically placed door has a wall horizontally', () => {
            const index = 4;
            let result = gamesService['isValidVerticalDoor'](invalidCase1, index, width, height);
            expect(result).to.be.equal(false);
            invalidCase1[3].type = TileTypes.GENERIC;
            invalidCase1[5].type = TileTypes.WALL;
            result = gamesService['isValidVerticalDoor'](invalidCase1, index, width, height);
            expect(result).to.be.equal(false);
        });

        it('should return false if horizontal placed door has a wall vertically', () => {
            const index = 4;
            let result = gamesService['isValidHorizontalDoor'](invalidCase2, index, width, height);
            expect(result).to.be.equal(false);
            invalidCase1[1].type = TileTypes.GENERIC;
            invalidCase1[7].type = TileTypes.WALL;
            result = gamesService['isValidHorizontalDoor'](invalidCase2, index, width, height);
            expect(result).to.be.equal(false);
        });

        it('should return false if door is placed on side horizontally', () => {
            const index = 1;
            const result = gamesService['isValidHorizontalDoor'](invalidCase3, index, width, height);
            expect(result).to.be.equal(false);
        });

        it('should return false if door is placed on side vertically', () => {
            const index = 3;
            const result = gamesService['isValidVerticalDoor'](invalidCase4, index, width, height);
            expect(result).to.be.equal(false);
        });
    });

    describe('validateItemPlacement', () => {
        const SMALL_MAP_SIZE = 10;
        const MEDIUM_MAP_SIZE = 15;
        const LARGE_MAP_SIZE = 20;
        it('should return valid for correct placements on a small map', () => {
            const result = gamesService['validateItemPlacement'](SMALL_MAP_SIZE, 2, 2);
            expect(result).to.deep.equal({ valid: true });
        });

        it('should return error if small map has incorrect startpoints', () => {
            let result = gamesService['validateItemPlacement'](SMALL_MAP_SIZE, 1, 2);
            expect(result).to.deep.equal({ valid: false, message: 'Vous devez placer deux points de départ dans une carte 10x10' });
            result = gamesService['validateItemPlacement'](SMALL_MAP_SIZE, 3, 2);
            expect(result).to.deep.equal({ valid: false, message: 'Vous devez placer deux points de départ dans une carte 10x10' });
        });

        it('should return error if small map has incorrect items', () => {
            let result = gamesService['validateItemPlacement'](SMALL_MAP_SIZE, 2, 1);
            expect(result).to.deep.equal({ valid: false, message: 'Vous devez placer deux objets dans une carte 10x10' });
            result = gamesService['validateItemPlacement'](SMALL_MAP_SIZE, 2, 3);
            expect(result).to.deep.equal({ valid: false, message: 'Vous devez placer deux objets dans une carte 10x10' });
        });

        it('should return valid for correct placements on a medium map', () => {
            const result = gamesService['validateItemPlacement'](MEDIUM_MAP_SIZE, 4, 4);
            expect(result).to.deep.equal({ valid: true });
        });

        it('should return error if medium map has incorrect startpoints', () => {
            let result = gamesService['validateItemPlacement'](MEDIUM_MAP_SIZE, 3, 4);
            expect(result).to.deep.equal({ valid: false, message: 'Vous devez placer quatre points de départ dans une carte 15x15' });
            result = gamesService['validateItemPlacement'](MEDIUM_MAP_SIZE, 5, 4);
            expect(result).to.deep.equal({ valid: false, message: 'Vous devez placer quatre points de départ dans une carte 15x15' });
        });

        it('should return error if medium map has incorrect items', () => {
            let result = gamesService['validateItemPlacement'](MEDIUM_MAP_SIZE, 4, 3);
            expect(result).to.deep.equal({ valid: false, message: 'Vous devez placer quatre objets dans une carte 15x15' });
            result = gamesService['validateItemPlacement'](MEDIUM_MAP_SIZE, 4, 5);
            expect(result).to.deep.equal({ valid: false, message: 'Vous devez placer quatre objets dans une carte 15x15' });
        });

        it('should return valid for correct placements on a large map', () => {
            const result = gamesService['validateItemPlacement'](LARGE_MAP_SIZE, 6, 6);
            expect(result).to.deep.equal({ valid: true });
        });

        it('should return error if large map has incorrect startpoints', () => {
            let result = gamesService['validateItemPlacement'](LARGE_MAP_SIZE, 5, 6);
            expect(result).to.deep.equal({ valid: false, message: 'Vous devez placer six points de départ dans une carte 20x20' });
            result = gamesService['validateItemPlacement'](LARGE_MAP_SIZE, 7, 6);
            expect(result).to.deep.equal({ valid: false, message: 'Vous devez placer six points de départ dans une carte 20x20' });
        });

        it('should return error if large map has incorrect items', () => {
            let result = gamesService['validateItemPlacement'](LARGE_MAP_SIZE, 6, 5);
            expect(result).to.deep.equal({ valid: false, message: 'Vous devez placer six objets dans une carte 20x20' });
            result = gamesService['validateItemPlacement'](LARGE_MAP_SIZE, 6, 7);
            expect(result).to.deep.equal({ valid: false, message: 'Vous devez placer six objets dans une carte 20x20' });
        });
    });

    describe('findInaccessibleTiles', () => {
        let width: number;
        let map: Tile[];

        beforeEach(() => {
            width = SMALL_SIZE;
        });

        it('should return an empty array if all GENERIC tiles are accessible', () => {
            map = [
                { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.GENERIC, position: { x: 1, y: 0 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.GENERIC, position: { x: 1, y: 1 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.GENERIC, position: { x: 1, y: 2 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 1 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, id: '', hasObject: false, image: '' },
            ];

            const result = gamesService['findInaccessibleTiles'](map, width);
            expect(result).to.deep.equal([]);
        });

        it('should return an array of inaccessible GENERIC tiles', () => {
            map = [
                { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.WALL, position: { x: 1, y: 0 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.WALL, position: { x: 1, y: 1 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.WALL, position: { x: 1, y: 2 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 1 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, id: '', hasObject: false, image: '' },
            ];
            let result = gamesService['findInaccessibleTiles'](map, width);
            expect(result.length).to.be.above(0);

            map = [
                { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.WALL, position: { x: 0, y: 1 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.WALL, position: { x: 1, y: 0 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.WALL, position: { x: 1, y: 1 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.GENERIC, position: { x: 1, y: 2 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 1 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, id: '', hasObject: false, image: '' },
            ];
            result = gamesService['findInaccessibleTiles'](map, width);
            expect(result.length).to.be.above(0);
        });

        it('should return an empty array if there are no GENERIC tiles', () => {
            map = [
                { type: TileTypes.WALL, position: { x: 0, y: 0 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.WALL, position: { x: 1, y: 0 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.WALL, position: { x: 2, y: 0 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.WALL, position: { x: 0, y: 1 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.WALL, position: { x: 1, y: 1 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.WALL, position: { x: 2, y: 1 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.WALL, position: { x: 0, y: 2 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.WALL, position: { x: 1, y: 2 }, id: '', hasObject: false, image: '' },
                { type: TileTypes.WALL, position: { x: 2, y: 2 }, id: '', hasObject: false, image: '' },
            ];

            const result = gamesService['findInaccessibleTiles'](map, width);
            expect(result).to.deep.equal([]);
        });
    });

    describe('isValidHorizontalDoor', () => {
        let width: number;
        let height: number;

        beforeEach(() => {
            width = SMALL_SIZE;
            height = SMALL_SIZE;
        });

        it('should return true for a valid vertical door placement', () => {
            const map = [
                { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '1' },
                { type: TileTypes.WALL, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '2' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '3' },
                { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '4' },
                { type: TileTypes.DOOROPEN, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '5' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '6' },
                { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '7' },
                { type: TileTypes.WALL, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '8' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '9' },
            ];
            const index = 4;
            const result = gamesService['isValidVerticalDoor'](map, index, width, height);
            expect(result).to.be.equal(true);
        });

        it('should return false if door is on the edge', () => {
            const map = [
                { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
                { type: TileTypes.DOOROPEN, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
                { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
                { type: TileTypes.GENERIC, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
                { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
                { type: TileTypes.WALL, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
            ];
            const index = 1;
            const result = gamesService['isValidHorizontalDoor'](map, index, width, height);
            expect(result).to.be.equal(false);
        });

        it('should return false if adjacent tiles are not walls', () => {
            const map = [
                { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
                { type: TileTypes.GENERIC, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
                { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
                { type: TileTypes.DOOROPEN, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
                { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
                { type: TileTypes.GENERIC, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
            ];
            const index = 4;
            const result = gamesService['isValidHorizontalDoor'](map, index, width, height);
            expect(result).to.be.equal(false);
        });

        it('should return false if tiles above and below are not GENERIC', () => {
            const map = [
                { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
                { type: TileTypes.WALL, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
                { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
                { type: TileTypes.DOOROPEN, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
                { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
                { type: TileTypes.WALL, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
            ];
            const index = 4;
            const result = gamesService['isValidHorizontalDoor'](map, index, width, height);
            expect(result).to.be.equal(false);
        });
    });

    describe('isValidVerticalDoor', () => {
        let width: number;
        let height: number;

        beforeEach(() => {
            width = SMALL_SIZE;
            height = SMALL_SIZE;
        });

        it('should return true for a valid horizontal door placement', () => {
            const map = [
                { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
                { type: TileTypes.GENERIC, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
                { type: TileTypes.WALL, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
                { type: TileTypes.DOOROPEN, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
                { type: TileTypes.WALL, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
                { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
                { type: TileTypes.GENERIC, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
            ];
            const index = 4;
            const result = gamesService['isValidHorizontalDoor'](map, index, width, height);
            expect(result).to.be.equal(true);
        });

        it('should return false if door is on the edge', () => {
            const map = [
                { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
                { type: TileTypes.GENERIC, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
                { type: TileTypes.WALL, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
                { type: TileTypes.DOOROPEN, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
                { type: TileTypes.WALL, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
                { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
                { type: TileTypes.GENERIC, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
            ];
            const index = 1;
            const result = gamesService['isValidVerticalDoor'](map, index, width, height);
            expect(result).to.be.equal(false);
        });

        it('should return false if adjacent tiles are not walls', () => {
            const map = [
                { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
                { type: TileTypes.GENERIC, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
                { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
                { type: TileTypes.DOOROPEN, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
                { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
                { type: TileTypes.GENERIC, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
            ];
            const index = 4;
            const result = gamesService['isValidVerticalDoor'](map, index, width, height);
            expect(result).to.be.equal(false);
        });

        it('should return false if tiles to the left and right are not GENERIC', () => {
            const map = [
                { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
                { type: TileTypes.GENERIC, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
                { type: TileTypes.WALL, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
                { type: TileTypes.DOOROPEN, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
                { type: TileTypes.WALL, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
                { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
                { type: TileTypes.WALL, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
                { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
            ];
            const index = 4;
            const result = gamesService['isValidVerticalDoor'](map, index, width, height);
            expect(result).to.be.equal(false);
        });
    });
});
