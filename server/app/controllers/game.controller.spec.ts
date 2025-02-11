// import { Application } from '@app/app';
// import { GamesService } from '@app/services/games.service';
// import { expect } from 'chai';
// import { StatusCodes } from 'http-status-codes';
// import { ObjectId, WithId } from 'mongodb';
// import { createStubInstance, SinonStubbedInstance } from 'sinon';
// import * as supertest from 'supertest';
// import { Container } from 'typedi';

// describe('GameController', () => {
//     interface GameDocument {
//         id: string;
//         name: string;
//         size: number;
//         mode: string;
//         description: string;
//         imageUrl: string;
//         lastModified: string;
//         isVisible: boolean;
//         nStartPoints: number;
//         map: unknown[];
//     }

//     const baseGames: WithId<GameDocument>[] = [
//         {
//             _id: new ObjectId('5f9d88f3c1b0e3b3b8b3b8b3'),
//             id: '1',
//             name: 'test',
//             size: 10,
//             mode: 'classique',
//             description: 'test',
//             imageUrl: 'test.png',
//             lastModified: new Date().toISOString(),
//             isVisible: true,
//             nStartPoints: 2,
//             map: [] as unknown[],
//         },
//         {
//             _id: new ObjectId('5f9d88f3c1b0e3b3b8b3b8b2'),
//             id: '2',
//             name: 'example',
//             size: 20,
//             mode: 'ctf',
//             description: 'example game',
//             imageUrl: 'example.png',
//             lastModified: new Date().toISOString(),
//             isVisible: false,
//             nStartPoints: 5,
//             map: [] as unknown[],
//         },
//     ];
//     let gamesService: SinonStubbedInstance<GamesService>;
//     let expressApp: Express.Application;

//     beforeEach(async () => {
//         gamesService = createStubInstance(GamesService);
//         gamesService.getAllGames.resolves(baseGames);
//         gamesService.getGamebyId.resolves(baseGames[0]);
//         const app = Container.get(Application);
//         // eslint-disable-next-line dot-notation
//         Object.defineProperty(app['gamesController'], 'gamesService', { value: gamesService });
//         expressApp = app.app;
//     });

//     it('should return all games on valid get request to root', async () => {
//         gamesService.getAllGames.resolves(baseGames);
//         return supertest(expressApp)
//             .get('/api/games')
//             .expect(StatusCodes.OK)
//             .then((response) => {
//                 console.log('Response body:', response.body); // Log the response body to debug
//                 if (!Array.isArray(response.body)) {
//                     throw new Error('Response body is not an array');
//                 }
//                 const responseGames = response.body.map((game: WithId<GameDocument>) => ({
//                     ...game,
//                     _id: new ObjectId(game._id).toString(),
//                 }));
//                 const expectedGames = baseGames.map((game) => ({
//                     ...game,
//                     _id: game._id.toString(),
//                 }));
//                 expect(responseGames).to.deep.equal(expectedGames);
//             });
//     });

//     it('should return game by id on valid get request to /:id', async () => {
//         return supertest(expressApp)
//             .get('/api/games/1')
//             .expect(StatusCodes.OK)
//             .then((response) => {
//                 console.log('Response body:', response.body); // Log the response body to debug
//                 const responseGame = {
//                     ...response.body,
//                     _id: new ObjectId(response.body._id).toString(),
//                 };
//                 const expectedGame = {
//                     ...baseGames[0],
//                     _id: baseGames[0]._id.toString(),
//                 };
//                 expect(responseGame).to.deep.equal(expectedGame);
//             });
//     });
// });