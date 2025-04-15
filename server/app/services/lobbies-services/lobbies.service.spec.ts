/* eslint-disable */  // les seuls erreurs sont en lien avec le import de sinon pour les mocks et 

import { Application } from '@app/app';
import { VIRTUAL_PLAYERS_NAMES } from '@app/constants/virtual-player';
import { LobbyController } from '@app/controllers/lobby-controller/lobby.controller';
import { DatabaseServiceMock } from '@app/services/games-services/games.service.spec';
import { FORM_PLAYER_AI_MOCK, FORM_PLAYER_MOCK } from '@common/constants/form-player-constants';
import { MOCK_GAME, MOCK_LOBBY, MOCK_LOBBY_2 } from '@common/constants/mock-constants';
import { MOCK_VALID_MAP_4 } from '@common/constants/mock-map-constants';
import { AiType, DiceValue } from '@common/enums/form-player-enum';
import { GameItemTypes } from '@common/enums/game-item-types';
import { MapSize } from '@common/enums/map-size';
import { FormPlayer, Stats } from '@common/interfaces/form-player';
import { Game } from '@common/interfaces/game';
import { GameItem } from '@common/interfaces/game-item';
import { Lobby } from '@common/interfaces/lobby';
import { expect } from 'chai';
import sinon from 'sinon';
import supertest from 'supertest';
import Container from 'typedi';
import { LobbiesService } from './lobbies.service';
const NB_PLAYERS = 4;
describe('lobbies service tests', () => {
    let service: LobbiesService;
    let dbServiceMock: DatabaseServiceMock;
    let testLobbies: Lobby[];
    let expressApp: Express.Application;
    const LOBBY_CODE = '0000';
    const SECOND_LOBBY_CODE = '0001';
    const testPlayer = { ...FORM_PLAYER_MOCK, name: 'try' };
    const mockUsedAvatars = [0];
    const aiPlayer = {...FORM_PLAYER_AI_MOCK, type: AiType.Aggressive};
    const MOCK_LOBBY_3 = {...MOCK_LOBBY, players: [aiPlayer]};
    beforeEach(async () => {
        Container.reset();
        dbServiceMock = new DatabaseServiceMock();
        await dbServiceMock.start();
        /* eslint-disable @typescript-eslint/no-explicit-any */ // pour avoir un dbService mock
        service = new LobbiesService(dbServiceMock as any);
        testLobbies = [{...MOCK_LOBBY}, {...MOCK_LOBBY_2}, {...MOCK_LOBBY_3}];
        await service.lobbiesCollection.deleteMany({});
        await service.lobbiesCollection.insertMany(testLobbies);
        Container.set(LobbiesService, service);
        Container.set(LobbyController, new LobbyController(service));
        const app = Container.get(Application);
        expressApp = app.app;
    });
    afterEach(async () => {
        await dbServiceMock['client'].close();
        await dbServiceMock.closeConnection();
    });
    it('should create a lobbies service', () => {
        expect(service).to.be.instanceOf(LobbiesService);
    });
    it('should get all lobbies', async () => {
        const lobbies = await service.getAllLobbies();
        expect(lobbies).to.be.an('array').that.is.not.empty;
    });
    it('should get lobby by code', async () => {
        const lobby = await service.getLobbyByCode(LOBBY_CODE);
        expect(lobby).to.deep.equal(testLobbies[0]);
    });
    it('should generate an unique id code', async () => {
        const code = await service.generateUniqueLobbyCode();
        expect(code).to.be.a('string').that.is.not.empty;
    });
    it('should kick player from lobby', async () => {
        await service.kickPlayerFromLobby(testLobbies[0], FORM_PLAYER_MOCK);
        expect((await service.getLobbyByCode(LOBBY_CODE)).players).to.be.an('array').that.is.empty;
    });

    it('should delete player startpoint from map', async () => {
        testLobbies[0].game.map[0].player = FORM_PLAYER_MOCK;
        testLobbies[0].game.map[0].object = {} as GameItem;
        testLobbies[0].game.map[0].object.type = GameItemTypes.StartPoint;
        await service.kickPlayerFromLobby(testLobbies[0], FORM_PLAYER_MOCK);
        expect(testLobbies[0].game.map[0].player).to.be.undefined;
    });

    it('should lock the lobby after kick if full', async () => {
        const lobby = await service.getLobbyByCode(LOBBY_CODE);
        lobby.players.push({} as FormPlayer, {} as FormPlayer, {} as FormPlayer, {} as FormPlayer, {} as FormPlayer, {} as FormPlayer);
        await service.lobbiesCollection.findOneAndUpdate({ code: LOBBY_CODE }, {$set: { isLocked: true}});
        await service.kickPlayerFromLobby(lobby, FORM_PLAYER_MOCK);
        expect((await service.getLobbyByCode(LOBBY_CODE)).isLocked).to.be.true;
    });

    it('should properly create lobby of each size', async () => {
        const MEDIUM_GAME: Game = {
            id:'',
            name:'',
            size: MapSize.Medium,
            mode: '',
            description: '',
            imageUrl: '',
            lastModified: new Date(),
            isVisible: true,
            nStartPoints: 4,
            map: MOCK_VALID_MAP_4,
        };
        const LARGE_GAME: Game = {
            ...MEDIUM_GAME,
            size: MapSize.Large,
        };
        let lobby = await service.createLobby(FORM_PLAYER_MOCK, MOCK_GAME);
        expect(lobby.game.size).to.be.equal(MapSize.Small);
        lobby = await service.createLobby(FORM_PLAYER_MOCK, MEDIUM_GAME);
        expect(lobby.game.size).to.be.equal(MapSize.Medium);
        lobby = await service.createLobby(FORM_PLAYER_MOCK, LARGE_GAME);
        expect(lobby.game.size).to.be.equal(MapSize.Large);
    });
    it('should successfully delete lobby', async () => {
        const succesful = await service.deleteLobby(LOBBY_CODE);
        expect(succesful).to.be.true;
    });
    it('should set dice4Value to defense and dice6Value to attack when randomStat is defense when adding virtual', async () => {
        const mathStub = sinon.stub(Math, 'floor').returns(1);
        const assignStub = sinon.stub(service as any, 'assignPlayerToStartTile').callsFake((lobby: Lobby, player: FormPlayer) => {
            const startTile = lobby.game.map.find(tile => tile.object?.type === GameItemTypes.StartPoint);
            if (startTile) {
                startTile.player = player;
                player.startPointTileId = startTile.id;
            }
        });
        let lobby = await service.getLobbyByCode(SECOND_LOBBY_CODE);
        await service.addVirtualPlayer(lobby, mockUsedAvatars);
        lobby = await service.getLobbyByCode(SECOND_LOBBY_CODE);
        const virtualPlayer = lobby.players.find((player) => VIRTUAL_PLAYERS_NAMES.includes(player.name));
        expect(virtualPlayer).to.exist;
        expect(virtualPlayer.dice4Value).to.equal(DiceValue.Defense);
        expect(virtualPlayer.dice6Value).to.equal(DiceValue.Attack);
        mathStub.restore();
        assignStub.restore();
        sinon.restore();
    });
    it('should set dice4Value to attack and dice6Value to defense when randomStat is attack when adding virtual', async () => {
        sinon.restore();
        const mathStub = sinon.stub(Math, 'floor').returns(0);
        let lobby = await service.getLobbyByCode(SECOND_LOBBY_CODE);
        await service.addVirtualPlayer(lobby, mockUsedAvatars);
        lobby = await service.getLobbyByCode(SECOND_LOBBY_CODE);
        const virtualPlayer = lobby.players.find((player) => VIRTUAL_PLAYERS_NAMES.includes(player.name));
        expect(virtualPlayer).to.exist;
        expect(virtualPlayer.dice4Value).to.equal(DiceValue.Attack);
        expect(virtualPlayer.dice6Value).to.equal(DiceValue.Defense);
        mathStub.restore();
        sinon.restore();
    });
    it("should update lobby's players", async () => {
        sinon.restore();
        const lobby = await service.getLobbyByCode(LOBBY_CODE);
        lobby.game.map = MOCK_VALID_MAP_4;
        lobby.players.push({ name: 'test-2' } as FormPlayer);
        lobby.players.push({ name: 'test-2' } as FormPlayer);
        const NEW_PLAYER: FormPlayer = {
            name: 'test',
            imageAvatarUrl: '',
            stats: {} as Stats,
            dice4Value: '',
            dice6Value: '',
        };
        await service.updateLobbyPlayers(lobby, NEW_PLAYER);
        expect((await service.getLobbyByCode(LOBBY_CODE)).players.length).to.be.equal(NB_PLAYERS);
        sinon.restore();
    });
    it('should return null if create lobby throws an error', async () => {
        const generateStub = sinon.stub(service, 'generateUniqueLobbyCode').throws(new Error('DB error'));
        const lobby = await service.createLobby(FORM_PLAYER_MOCK, MOCK_GAME);
        expect(lobby).to.be.null;
        expect(generateStub.calledOnce).to.be.true;
        sinon.restore();
    });
    it('should not throw error unless lobby is locked', async () => {
        let lobby = await service.getLobbyByCode(LOBBY_CODE);
        expect(service.lobbyValidation.bind(service, lobby)).to.not.throw();
        service.lobbiesCollection.findOneAndUpdate({ code: LOBBY_CODE }, { $set: { isLocked: true } });
        lobby = await service.getLobbyByCode(LOBBY_CODE);
        expect(() => {
            service.lobbyValidation(lobby);
        }).to.throw('La salle est bloqué, vous ne pouvez pas rejoindre');
    });

    it('should throw error if lobby has max players', async () => {
        const newPlayers: FormPlayer[] = [
            {} as FormPlayer,
            {} as FormPlayer,
            {} as FormPlayer,
            {} as FormPlayer,
            {} as FormPlayer,
            {} as FormPlayer,
            {} as FormPlayer,
        ];
        service.lobbiesCollection.findOneAndUpdate({ code: LOBBY_CODE }, { $set: { players: newPlayers, isLocked: false } });
        const lobby = await service.getLobbyByCode(LOBBY_CODE);
        expect(() => {
            service.lobbyValidation(lobby);
        }).to.throw('La salle est remplie, vous ne pouvez pas rejoindre');
    });
    it('should update lobby visibility', async () => {
        let lobby = await service.getLobbyByCode(LOBBY_CODE);
        expect(lobby.isLocked).to.be.false;
        await service.updateLobbyAccesibility(LOBBY_CODE, { isLocked: true });
        lobby = await service.getLobbyByCode(LOBBY_CODE);
        expect(lobby.isLocked).to.be.true;
    });
    it('should lock lobby if lobby player is at its maximum', async () => {
        sinon.restore();
        const lobby = await service.getLobbyByCode(SECOND_LOBBY_CODE);
        lobby.game.map = [];
        lobby.maxPlayers = 2;
        await service.updateLobbyPlayers(lobby, testPlayer);
        const response = await supertest(expressApp).get(`/api/lobbies/accesibility/${SECOND_LOBBY_CODE}`);
        expect(response.body).to.equal(true);
        sinon.restore();
    });
    it('should still be unlocked if lobby player is not at its maximum', async () => {
        sinon.restore();
        const lobby = await service.getLobbyByCode(SECOND_LOBBY_CODE);
        lobby.game.map = [];
        lobby.isLocked = false;
        await service.updateLobbyPlayers(lobby, testPlayer);
        const response = await supertest(expressApp).get(`/api/lobbies/accesibility/${SECOND_LOBBY_CODE}`);
        expect(response.body).to.equal(false);
        sinon.restore();
    });

    it('should update the player type in the lobby', async () => {
        const updatedPlayer = await service.changeAiType(MOCK_LOBBY_3, aiPlayer, AiType.Defensive);
        expect(updatedPlayer.type).to.be.equal(AiType.Defensive);
    });
});
