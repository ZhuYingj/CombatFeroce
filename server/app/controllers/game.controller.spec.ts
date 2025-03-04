/* eslint-disable @typescript-eslint/no-explicit-any */
import { Application } from '@app/app';
import { TileTypes } from '@app/interfaces/tile';
import { GamesService } from '@app/services/games-services/games.service';
import { expect } from 'chai';
import { StatusCodes } from 'http-status-codes';
import { ObjectId, WithId } from 'mongodb';
import { createStubInstance, SinonStubbedInstance } from 'sinon';
import * as supertest from 'supertest';
import { Container } from 'typedi';

describe('GameController', () => {
    interface GameDocument {
        id: string;
        name: string;
        size: number;
        mode: string;
        description: string;
        imageUrl: string;
        lastModified: string;
        isVisible: boolean;
        nStartPoints: number;
        map: unknown[];
    }

    const baseGames: WithId<GameDocument>[] = [
        {
            _id: new ObjectId('5f9d88f3c1b0e3b3b8b3b8b3'),
            id: '1',
            name: 'test',
            size: 10,
            mode: 'classique',
            description: 'test',
            imageUrl: 'test.png',
            lastModified: new Date().toISOString(),
            isVisible: true,
            nStartPoints: 2,
            map: [] as unknown[],
        },
        {
            _id: new ObjectId('5f9d88f3c1b0e3b3b8b3b8b2'),
            id: '2',
            name: 'example',
            size: 20,
            mode: 'ctf',
            description: 'example game',
            imageUrl: 'example.png',
            lastModified: new Date().toISOString(),
            isVisible: false,
            nStartPoints: 5,
            map: [] as unknown[],
        },
    ];
    let gamesService: SinonStubbedInstance<GamesService>;
    let expressApp: Express.Application;

    beforeEach(async () => {
        gamesService = createStubInstance(GamesService);
        gamesService.getAllGames.resolves(baseGames);
        gamesService.getAllPublicGames.resolves(baseGames.filter((g) => g.isVisible));
        gamesService.getGamebyId.resolves(baseGames[1]);
        gamesService.getGameValidity.resolves(true);
        gamesService.updateGameVisibilityById.resolves(true);
        gamesService.deleteGame.resolves();

        const app = Container.get(Application);
        // eslint-disable-next-line dot-notation
        Object.defineProperty(app['gamesController'], 'gamesService', { value: gamesService });
        expressApp = app.app;
    });

    it('should get all games as admin', async () => {
        return supertest(expressApp)
            .get('/api/games/?role=admin')
            .expect(StatusCodes.OK)
            .then((response) => {
                response.body.forEach((game: any, index: number) => {
                    expect({ ...game, _id: undefined }).to.deep.equal({ ...baseGames[index], _id: undefined });
                });
            });
    });

    it('should get all public games', async () => {
        return supertest(expressApp)
            .get('/api/games/?role=user')
            .expect(StatusCodes.OK)
            .then((response) => {
                response.body.forEach((game: any, index: number) => {
                    expect({ ...game, _id: undefined }).to.deep.equal({ ...baseGames[index], _id: undefined });
                });
            });
    });

    it('should return server error if getAllGames throws an error', async () => {
        gamesService.getAllGames.rejects(new Error('Database error'));

        const response = await supertest(expressApp).get('/api/games?role=admin');

        expect(response.status).to.equal(StatusCodes.INTERNAL_SERVER_ERROR);
        expect(response.body).to.have.property('message', 'Error fetching games');
        expect(response.body).to.have.property('error');
    });

    it('should get a game by id', async () => {
        return supertest(expressApp)
            .get(`/api/games/${baseGames[1].id}`)
            .expect(StatusCodes.OK)
            .then((response) => {
                expect(response.body.id).to.deep.equal(baseGames[1].id);
            });
    });

    it('should return 404 if game is not found', async () => {
        gamesService.getGamebyId.resolves(null);
        return supertest(expressApp).get('/api/games/fakeId').expect(StatusCodes.NOT_FOUND);
    });

    it('should return server error if getGamebyId throws an error', async () => {
        gamesService.getGamebyId.rejects(new Error('Database error'));

        const response = await supertest(expressApp).get(`/api/games/${baseGames[1].id}`);
        expect(response.status).to.equal(StatusCodes.INTERNAL_SERVER_ERROR);
        expect(response.body).to.have.property('error');
    });

    it('should check game validity', async () => {
        return supertest(expressApp)
            .get(`/api/games/validity/${baseGames[0].id}`)
            .set('xIsAdmin', 'true')
            .expect(StatusCodes.OK)
            .then((response) => {
                expect(response.body).to.be.equal(true);
            });
    });

    it('should return server error if getGameValidity throws an error', async () => {
        gamesService.getGameValidity.rejects(new Error('Database error'));

        const response = await supertest(expressApp).get(`/api/games/validity/${baseGames[0].id}`);
        expect(response.status).to.equal(StatusCodes.INTERNAL_SERVER_ERROR);
        expect(response.body).to.have.property('error');
    });

    it('should add a new game if cant find game', async () => {
        gamesService.getGamebyId.resolves(undefined);
        return supertest(expressApp).post('/api/games').send(baseGames[0]).set('Accept', 'application/json').expect(StatusCodes.CREATED);
    });

    it('should update an existing game', async () => {
        gamesService.getGamebyId.resolves(baseGames[1]);
        gamesService.updateGame.resolves();

        const response = await supertest(expressApp).post('/api/games').send(baseGames[0]).set('Accept', 'application/json');

        expect(response.status).to.equal(StatusCodes.OK);
    });

    it('should return server error if getGamebyId throws an error', async () => {
        gamesService.getGamebyId.rejects(new Error('Database error'));

        const response = await supertest(expressApp).post('/api/games').send(baseGames[0]).set('Accept', 'application/json');
        expect(response.status).to.equal(StatusCodes.INTERNAL_SERVER_ERROR);
        expect(response.body).to.have.property('error');
    });

    it('should update game visibility', async () => {
        return supertest(expressApp).patch(`/api/games/${baseGames[0].id}`).send({ isVisible: false }).expect(StatusCodes.OK);
    });

    it('should throw error if no game found', async () => {
        gamesService.updateGameVisibilityById.resolves(false);
        return supertest(expressApp).patch(`/api/games/${baseGames[0].id}`).send({ isVisible: true }).expect(StatusCodes.NOT_FOUND);
    });

    it('should throw error if error in updateGameVisibilityById', async () => {
        gamesService.updateGameVisibilityById.rejects(new Error('Database error'));
        return supertest(expressApp).patch(`/api/games/${baseGames[0].id}`).send({ isVisible: true }).expect(StatusCodes.INTERNAL_SERVER_ERROR);
    });

    it('should update an existing game', async () => {
        return supertest(expressApp).put(`/api/games/${baseGames[0].id}`).send(baseGames[0]).expect(StatusCodes.OK);
    });

    it('should throw an error if updateGame throws an error', async () => {
        gamesService.updateGame.rejects(new Error('Database error'));
        return supertest(expressApp).put(`/api/games/${baseGames[0].id}`).send(baseGames[0]).expect(StatusCodes.INTERNAL_SERVER_ERROR);
    });

    it('should delete a game', async () => {
        gamesService.deleteGame.resolves(true);
        return supertest(expressApp).delete(`/api/games/${baseGames[0].id}`).expect(StatusCodes.OK);
    });

    it('should not delete a game if deleteGame cant find the game', async () => {
        gamesService.deleteGame.resolves(false);
        return supertest(expressApp).delete(`/api/games/${baseGames[0].id}`).expect(StatusCodes.NOT_FOUND);
    });

    it('should throw an error game if deleteGame throws an error', async () => {
        gamesService.deleteGame.rejects(new Error('Database error'));
        return supertest(expressApp).delete(`/api/games/${baseGames[0].id}`).expect(StatusCodes.INTERNAL_SERVER_ERROR);
    });

    it('should throw error if game doesnt have name', async () => {
        baseGames[0].name = null;
        gamesService.isValidMap.resolves({ valid: false, message: 'false' });
        return supertest(expressApp).post('/api/games/validateGame').send(baseGames[0]).expect(StatusCodes.BAD_REQUEST);
    });

    it('should throw error if game doesnt have description', async () => {
        baseGames[0].description = null;
        gamesService.isValidMap.resolves({ valid: false, message: 'false' });
        return supertest(expressApp).post('/api/games/validateGame').send(baseGames[0]).expect(StatusCodes.BAD_REQUEST);
    });

    it('should throw error if map is undefined', async () => {
        baseGames[0].map = undefined;
        gamesService.isValidMap.resolves({ valid: false, message: 'false' });
        return supertest(expressApp).post('/api/games/validateGame').send(baseGames[0]).expect(StatusCodes.BAD_REQUEST);
    });

    it('should validate a game correctly', async () => {
        gamesService.isValidMap.resolves({ valid: true, message: 'true' });
        baseGames[0].map = [{ type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' }];
        return supertest(expressApp).post('/api/games/validateGame').send(baseGames[0]).expect(StatusCodes.OK);
    });
});
