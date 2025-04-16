/* eslint-disable @typescript-eslint/no-explicit-any */ // pour avoir un mock d'interface vide
/* eslint-disable */  // les seuls erreurs sont en lien avec les sinon et les any utilisés pour les tests on a donc désactiver le lint

import { Application } from '@app/app';
import { LobbiesService } from '@app/services/lobbies-services/lobbies.service';
import { FORM_PLAYER_AI_MOCK, FORM_PLAYER_MOCK } from '@common/constants/form-player-constants';
import { MOCK_GAME, MOCK_LOBBY } from '@common/constants/mock-constants';
import { AiType } from '@common/enums/form-player-enum';
import { Lobby } from '@common/interfaces/lobby';
import { expect } from 'chai';
import { StatusCodes } from 'http-status-codes';
import { ObjectId, WithId } from 'mongodb';
import sinon, { createStubInstance, SinonStubbedInstance } from 'sinon';
import supertest from 'supertest';
import { Container } from 'typedi';
import { LobbyController } from './lobby.controller';

describe('LobbyController', () => {
    const baseLobbies: WithId<Lobby>[] = [
        {
            _id: new ObjectId('5f9d88f3c1b0e3b3b8b3b8b3'),
            code: '1234',
            players: [FORM_PLAYER_MOCK],
            isLocked: true,
            host: 'test',
            game: MOCK_GAME,
            minPlayers: 2,
            maxPlayers: 6,
        },
        {
            _id: new ObjectId('5f9d88f3c1b0e3b3b8b3b8b4'),
            code: '5678',
            players: [FORM_PLAYER_MOCK],
            isLocked: true,
            host: 'abc',
            game: MOCK_GAME,
            minPlayers: 2,
            maxPlayers: 6,
        },
    ];
    const newAccesibility = { isLocked: true };
    const lobbyCode = MOCK_LOBBY.code;
    const aiPlayer = { ...FORM_PLAYER_AI_MOCK, type: AiType.Aggressive };
    const lobbyMockEvent = { ...MOCK_LOBBY, players: [aiPlayer] };
    let lobbiesService: SinonStubbedInstance<LobbiesService>;
    let expressApp: Express.Application;
    let lobbyController: LobbyController;
    /* eslint-disable prefer-const */
    let mockRes: Partial<Response>;
    mockRes = {
        status: sinon.stub().returnsThis(),
        json: sinon.stub(),
    } as any;

    beforeEach(async () => {
        lobbiesService = createStubInstance(LobbiesService);
        lobbiesService.getAllLobbies.resolves(baseLobbies);
        lobbyController = new LobbyController(lobbiesService as any);
        const app = Container.get(Application);
        // eslint-disable-next-line dot-notation
        Object.defineProperty(app['lobbiesController'], 'lobbiesService', { value: lobbiesService });

        expressApp = app.app;
    });

    it('should get all lobbies', async () => {
        lobbiesService.getAllLobbies.resolves(baseLobbies);
        return supertest(expressApp)
            .get('/api/lobbies/')
            .expect(StatusCodes.OK)
            .then((response) => {
                response.body.forEach((lobby: any, index: number) => {
                    expect({ ...lobby, game: undefined, _id: undefined }).to.deep.equal({ ...baseLobbies[index], game: undefined, _id: undefined });
                });
            });
    });

    it('should throw not found if lobby is not found', async () => {
        lobbiesService.getLobbyByCode.resolves(null);
        return supertest(expressApp).get('/api/lobbies/fakeCode').expect(StatusCodes.NOT_FOUND);
    });

    it('should return server error if getAllLobbies throws an error', async () => {
        lobbiesService.getAllLobbies.rejects(new Error('Database error'));
        const response = await supertest(expressApp).get('/api/lobbies/');
        expect(response.status).to.equal(StatusCodes.INTERNAL_SERVER_ERROR);
    });

    it('should get lobby by code', async () => {
        lobbiesService.getLobbyByCode.resolves(baseLobbies[0]);
        return supertest(expressApp)
            .get(`/api/lobbies/${baseLobbies[0].code}`)
            .expect(StatusCodes.OK)
            .then((response) => {
                expect(response.body.code).to.deep.equal(baseLobbies[0].code);
            });
    });

    it('should return server error if get lobby by code throws an error', async () => {
        lobbiesService.getLobbyByCode.rejects(new Error('Database error'));
        const response = await supertest(expressApp).get(`/api/lobbies/${baseLobbies[0].code}`);
        expect(response.status).to.equal(StatusCodes.INTERNAL_SERVER_ERROR);
    });

    it('should get lobby accessibility by code', async () => {
        lobbiesService.getLobbyByCode.resolves(baseLobbies[0]);
        return supertest(expressApp).get(`/api/lobbies/accesibility/${baseLobbies[0].code}`).expect(StatusCodes.OK);
    });

    it('should throw not found error if lobby is not found while changing lobby accessibility', async () => {
        lobbiesService.getLobbyByCode.resolves(null);
        return supertest(expressApp).get('/api/lobbies/accesibility/fakeCode').expect(StatusCodes.NOT_FOUND);
    });

    it('should return server error if get lobby accessibility by code throws an error', async () => {
        lobbiesService.getLobbyByCode.rejects(new Error('Database error'));
        return supertest(expressApp).get(`/api/lobbies/accesibility/${baseLobbies[0].code}`).expect(StatusCodes.INTERNAL_SERVER_ERROR);
    });

    it('should create a lobby successfully', async () => {
        lobbiesService.createLobby.resolves(baseLobbies[0]);
        return supertest(expressApp)
            .post('/api/lobbies/')
            .send({
                playerList: [FORM_PLAYER_MOCK],
                selectedGame: MOCK_GAME,
            })
            .expect(StatusCodes.CREATED)
            .then((response) => {
                expect(response.body.code).to.deep.equal(baseLobbies[0].code);
                expect(response.body.host).to.deep.equal(baseLobbies[0].host);
                expect(response.body.isLocked).to.deep.equal(baseLobbies[0].isLocked);
                expect(response.body.players).to.deep.equal(baseLobbies[0].players);
            });
    });

    it('should return server error if create lobby throws an error', async () => {
        lobbiesService.createLobby.rejects(new Error('Database error'));
        return supertest(expressApp)
            .post('/api/lobbies/')
            .send({ playerList: [FORM_PLAYER_MOCK], selectedGame: MOCK_GAME })
            .expect(StatusCodes.INTERNAL_SERVER_ERROR);
    });

    it('should successfully delete a lobby', async () => {
        lobbiesService.deleteLobby.resolves(true);
        return supertest(expressApp).delete(`/api/lobbies/${lobbyCode}`).expect(StatusCodes.OK);
    });

    it('should throw not found error if the lobby is not found while deleting lobby', async () => {
        lobbiesService.deleteLobby.resolves(null);
        return supertest(expressApp).delete(`/api/lobbies/${lobbyCode}`).expect(StatusCodes.NOT_FOUND);
    });

    it('should return server error if there is an internal server error during deletion of lobby', async () => {
        lobbiesService.deleteLobby.rejects(new Error('Database error'));
        return supertest(expressApp).delete(`/api/lobbies/${lobbyCode}`).expect(StatusCodes.INTERNAL_SERVER_ERROR);
    });

    it('should successfully join a lobby', async () => {
        const newPlayer = { ...FORM_PLAYER_MOCK, name: 'rip' };
        lobbiesService.getLobbyByCode.resolves(MOCK_LOBBY);
        lobbiesService.updateLobbyPlayers.resolves(true);
        const updatedLobby = { ...MOCK_LOBBY, players: [...MOCK_LOBBY.players, newPlayer] };
        lobbiesService.getLobbyByCode.resolves(updatedLobby);
        return supertest(expressApp)
            .patch(`/api/lobbies/join/${lobbyCode}`)
            .send(newPlayer)
            .expect(StatusCodes.OK)
            .then((response) => {
                expect(response.body.players).to.deep.include(newPlayer);
            });
    });

    it('should throw error if lobby is not found while trying to join lobby', async () => {
        lobbiesService.getLobbyByCode.resolves(null);
        return supertest(expressApp).patch('/api/lobbies/join/fakeCode').send(FORM_PLAYER_MOCK).expect(StatusCodes.NOT_FOUND);
    });

    it('should throw error if player could not join the lobby', async () => {
        lobbiesService.getLobbyByCode.resolves(MOCK_LOBBY);
        lobbiesService.updateLobbyPlayers.resolves(false);
        return supertest(expressApp).patch(`/api/lobbies/join/${lobbyCode}`).send(FORM_PLAYER_MOCK).expect(StatusCodes.CONFLICT);
    });

    it('should return server error if updateLobbyPlayers throws an error while updating lobby players', async () => {
        lobbiesService.getLobbyByCode.resolves(MOCK_LOBBY);
        lobbiesService.updateLobbyPlayers.rejects(new Error('Database error'));
        return supertest(expressApp).patch(`/api/lobbies/join/${lobbyCode}`).send(FORM_PLAYER_MOCK).expect(StatusCodes.INTERNAL_SERVER_ERROR);
    });

    it('should successfully kick a player', async () => {
        const updatedLobby = { ...MOCK_LOBBY, players: [] as any };
        lobbiesService.getLobbyByCode.resolves(MOCK_LOBBY);
        lobbiesService.kickPlayerFromLobby.resolves(true);
        lobbiesService.getLobbyByCode.resolves(updatedLobby);
        return supertest(expressApp).patch(`/api/lobbies/kick/${lobbyCode}`).send(FORM_PLAYER_MOCK).expect(StatusCodes.OK);
    });

    it('should throw error if the lobby is not found', async () => {
        lobbiesService.getLobbyByCode.resolves(null);
        return supertest(expressApp).patch(`/api/lobbies/kick/${lobbyCode}`).send(FORM_PLAYER_MOCK).expect(StatusCodes.NOT_FOUND);
    });

    it('should throw conflit error if the player cannot be kicked', async () => {
        lobbiesService.getLobbyByCode.resolves(MOCK_LOBBY);
        lobbiesService.kickPlayerFromLobby.resolves(false);
        return supertest(expressApp).patch(`/api/lobbies/kick/${lobbyCode}`).send(FORM_PLAYER_MOCK).expect(StatusCodes.CONFLICT);
    });

    it('should return server error if there is an internal server error', async () => {
        lobbiesService.getLobbyByCode.rejects(new Error('Database error'));
        return supertest(expressApp).patch(`/api/lobbies/kick/${lobbyCode}`).send(FORM_PLAYER_MOCK).expect(StatusCodes.INTERNAL_SERVER_ERROR);
    });

    it('should successfully change the lobby accessibility', async () => {
        lobbiesService.updateLobbyAccesibility.resolves(true);
        return supertest(expressApp).patch(`/api/lobbies/lock/${lobbyCode}`).send(newAccesibility).expect(StatusCodes.OK);
    });

    it('should return not found if the lobby is not found', async () => {
        lobbiesService.updateLobbyAccesibility.resolves(false);
        return supertest(expressApp).patch(`/api/lobbies/lock/${lobbyCode}`).send(newAccesibility).expect(StatusCodes.NOT_FOUND);
    });

    it('should return server error if there is an internal error during accesibility updates', async () => {
        lobbiesService.updateLobbyAccesibility.rejects(new Error('Database error'));
        return supertest(expressApp).patch(`/api/lobbies/lock/${lobbyCode}`).send(newAccesibility).expect(StatusCodes.INTERNAL_SERVER_ERROR);
    });

    it('should successfully add a virtual player', async () => {
        lobbiesService.getLobbyByCode.resolves(MOCK_LOBBY);
        lobbiesService.addVirtualPlayer.resolves(true);
        return supertest(expressApp).patch('/api/lobbies/addVirtualPlayer').send({ lobbyCode }).expect(StatusCodes.OK);
    });

    it('should return not found if the lobby is not found while adding virtual player', async () => {
        lobbiesService.getLobbyByCode.resolves(null);
        return supertest(expressApp).patch('/api/lobbies/addVirtualPlayer').send({ lobbyCode }).expect(StatusCodes.NOT_FOUND);
    });

    it('should return server error if there is an error while adding virtual player', async () => {
        lobbiesService.getLobbyByCode.rejects(new Error('Database error'));
        return supertest(expressApp).patch('/api/lobbies/addVirtualPlayer').send({ lobbyCode }).expect(StatusCodes.INTERNAL_SERVER_ERROR);
    });

    it('should change type of ai player', async () => {
        lobbiesService.getLobbyByCode.resolves(lobbyMockEvent);
        lobbiesService.changeAiType.resolves(aiPlayer);
        return supertest(expressApp)
            .patch('/api/lobbies/changeTypeAi')
            .send({
                lobbyCode: lobbyMockEvent.code,
                player: aiPlayer,
                type: AiType.Defensive,
            })
            .expect(StatusCodes.OK);
    });

    it('should return internet server error code if an error occurs while getting lobby and changing type of ai player', async () => {
        lobbiesService.getLobbyByCode.rejects(new Error('Database error'));
        return supertest(expressApp)
            .patch('/api/lobbies/changeTypeAi')
            .send({
                lobbyCode: lobbyMockEvent.code,
                player: aiPlayer,
                type: AiType.Defensive,
            })
            .expect(StatusCodes.INTERNAL_SERVER_ERROR);
    });

    it('should return 200 OK with lobby when successful', async () => {
        lobbiesService.getLobbyByCode.resolves(lobbyMockEvent);
        await (lobbyController as any).handleLobbyResult(lobbyMockEvent.code, true, mockRes as Response, '');
        sinon.assert.calledOnceWithExactly(mockRes.status as unknown as sinon.SinonStub, StatusCodes.OK);
        sinon.assert.calledOnceWithExactly(mockRes.json as sinon.SinonStub, lobbyMockEvent);
    });
});
