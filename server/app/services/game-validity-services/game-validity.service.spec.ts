/* eslint-disable @typescript-eslint/no-magic-numbers */
import { GameValidityService } from '@app/services/game-validity-services/game-validity.service';
import { GamesService } from '@app/services/games-services/games.service';
import { GameMode } from '@common/enums/game-mode';
import { Game } from '@common/interfaces/game';
import { Tile } from '@common/interfaces/tile';
import { expect } from 'chai';
import { ObjectId, WithId } from 'mongodb';
import { createStubInstance, SinonStubbedInstance } from 'sinon';

describe('GameValidityService', () => {
    let gameValidityService: GameValidityService;
    let gamesService: SinonStubbedInstance<GamesService>;

    let baseGames: WithId<Game>[];

    beforeEach(() => {
        gamesService = createStubInstance(GamesService);
        gamesService.getGameByName.resolves(undefined);
        gamesService.isValidMap.resolves(true);

        gameValidityService = new GameValidityService(gamesService);

        baseGames = [
            {
                _id: new ObjectId('5f9d88f3c1b0e3b3b8b3b8b3'),
                id: '1',
                name: 'test',
                size: 10,
                mode: GameMode.CLASSIC,
                description: 'test',
                imageUrl: 'test.png',
                lastModified: new Date(),
                isVisible: true,
                nStartPoints: 2,
                map: [] as Tile[],
            },
            {
                _id: new ObjectId('5f9d88f3c1b0e3b3b8b3b8b2'),
                id: '2',
                name: 'example',
                size: 20,
                mode: GameMode.CTF,
                description: 'example game',
                imageUrl: 'example.png',
                lastModified: new Date(),
                isVisible: false,
                nStartPoints: 5,
                map: [] as Tile[],
            },
        ];
    });

    it('should validate a game correctly', async () => {
        const errors = await gameValidityService.validateGame(baseGames[0]);
        expect(errors.length).equal(0);
    });

    it('should return error if game name is too long', async () => {
        baseGames[0].name = 'A'.repeat(21);
        const errors = await gameValidityService.validateGame(baseGames[0]);
        expect(errors).contain(' Le nom du jeu doit être entre 1 et 20 caractères');
    });

    it('should return error if game name is empty', async () => {
        baseGames[0].name = '';
        const errors = await gameValidityService.validateGame(baseGames[0]);
        expect(errors).contain(' Le nom du jeu doit être entre 1 et 20 caractères');
    });

    it('should return error if game name contains only spaces', async () => {
        baseGames[0].name = '   ';
        const errors = await gameValidityService.validateGame(baseGames[0]);
        expect(errors).contain(' Le nom du jeu ne peut pas être vide ou contenir uniquement des espaces');
    });

    it('should return error if game description is too long', async () => {
        baseGames[0].description = 'A'.repeat(151);
        const errors = await gameValidityService.validateGame(baseGames[0]);
        expect(errors).contain(' La description du jeu doit être entre 0 et 150 caractères');
    });

    it('should return error if game description contains only spaces', async () => {
        baseGames[0].description = '   ';
        const errors = await gameValidityService.validateGame(baseGames[0]);
        expect(errors).contain(' La description du jeu ne peut pas être vide ou contenir uniquement des espaces');
    });

    it('should return error if map is invalid', async () => {
        gamesService.isValidMap.resolves(false);
        const errors = await gameValidityService.validateGame(baseGames[0]);
        expect(errors.length).equal(0);
    });

    it('should not return error if game name exists but has the same id', async () => {
        gamesService.getGameByName.resolves(baseGames[0]);
        baseGames[0].id = '1';
        const errors = await gameValidityService.validateGame(baseGames[0]);
        expect(errors).not.to.contain(' Un jeu avec ce nom existe déjà');
    });

    it('should not return error if game name does not exist', async () => {
        gamesService.getGameByName.resolves(undefined);
        const errors = await gameValidityService.validateGame(baseGames[0]);
        expect(errors).not.to.contain(' Un jeu avec ce nom existe déjà');
    });

    it('should return error if game name exists and has a different id', async () => {
        gamesService.getGameByName.resolves(baseGames[1]);
        baseGames[0].id = 'different-id';
        baseGames[0].name = 'example';
        const errors = await gameValidityService.validateGame(baseGames[0]);
        expect(errors).to.contain(' Un jeu avec ce nom existe déjà');
    });

    it('should return error if game name exists and game id is empty', async () => {
        gamesService.getGameByName.resolves(baseGames[1]);
        baseGames[0].id = '';
        baseGames[0].name = 'example';
        const errors = await gameValidityService.validateGame(baseGames[0]);
        expect(errors).to.contain(' Un jeu avec ce nom existe déjà');
    });

    it('should not return error if game name exists but game id is the same', async () => {
        gamesService.getGameByName.resolves(baseGames[0]);
        baseGames[0].id = '1';
        baseGames[0].name = 'test';
        const errors = await gameValidityService.validateGame(baseGames[0]);
        expect(errors).not.to.contain(' Un jeu avec ce nom existe déjà');
    });
});
