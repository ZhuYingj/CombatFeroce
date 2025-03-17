import { DatabaseServiceMock } from '@app/services/games-services/games.service.spec';
import { FORM_PLAYER_MOCK } from '@common/constants/form-player-constants';
import { MOCK_GAME, MOCK_LOBBY } from '@common/constants/mock-constants';
import { MapSize } from '@common/enums/map-size';
import { FormPlayer, Stats } from '@common/interfaces/form-player';
import { Game } from '@common/interfaces/game';
import { Lobby } from '@common/interfaces/lobby';
import { expect } from 'chai';
import sinon from 'sinon';
import { LobbiesService } from './lobbies.service';


describe('lobbies service tests', () => {

    let service: LobbiesService;
    let dbServiceMock: DatabaseServiceMock;
    let testLobbies: Lobby[];
    const LOBBY_CODE = '0000';
    beforeEach(async () => {
        dbServiceMock = new DatabaseServiceMock();
        await dbServiceMock.start();
        /* eslint-disable @typescript-eslint/no-explicit-any */ //pour avoir un dbService mock
        service = new LobbiesService(dbServiceMock as any);
        testLobbies = [
            MOCK_LOBBY,

        ];
        await service.lobbiesCollection.insertMany(testLobbies);
    });
    afterEach(async ()=>{
        await dbServiceMock['client'].close();
        await dbServiceMock.closeConnection();
    });
    it('should create a lobbies service', ()=>{
        expect(service).to.be.instanceOf(LobbiesService);
    });
    it('should get all lobbies', async ()=>{
        const lobbies = await service.getAllLobbies();
        expect(lobbies).to.be.an('array').that.is.not.empty;
    });
    it('should get lobby by code', async ()=>{
        const lobby = await service.getLobbyByCode(LOBBY_CODE);
        expect(lobby).to.deep.equal(testLobbies[0]);
    });
    it('should generate an unique id code', async ()=>{
        const code = await service.generateUniqueLobbyCode();
        expect(code).to.be.a('string').that.is.not.empty;
    });
    it('should kick player from lobby', async ()=>{
        await service.kickPlayerFromLobby(testLobbies[0], FORM_PLAYER_MOCK);
        expect((await service.getLobbyByCode(LOBBY_CODE)).players).to.be.an('array').that.is.empty;
    });
    it('should lock the lobby after kick if full', async ()=>{
        const lobby = await service.getLobbyByCode('0000');
        lobby.players.push({} as FormPlayer,{} as FormPlayer,{} as FormPlayer,{} as FormPlayer,{} as FormPlayer, {} as FormPlayer);
        await service.kickPlayerFromLobby(lobby, FORM_PLAYER_MOCK);
        expect((await service.getLobbyByCode(LOBBY_CODE)).isLocked).to.be.true;
    });
    it('should disconnect guest from lobby', async ()=>{
        await service.disconnectGuest(LOBBY_CODE, FORM_PLAYER_MOCK);
        expect((await service.getLobbyByCode(LOBBY_CODE)).players).to.be.an('array').that.is.empty;
    });
    it('should properly create lobby of each size', async ()=>{
        const MEDIUM_GAME: Game = {
            id:'',
            name:'',
            size: MapSize.MEDIUM,
            mode: '',
            description: '',
            imageUrl: '',
            lastModified: new Date(),
            isVisible: true,
            nStartPoints: 4,
            map: [],
        };
        const LARGE_GAME : Game = {
            id:'',
            name:'',
            size: MapSize.LARGE,
            mode: '',
            description: '',
            imageUrl: '',
            lastModified: new Date(),
            isVisible: true,
            nStartPoints: 4,
            map: [],
        }; 
        let lobby = await service.createLobby(FORM_PLAYER_MOCK, MOCK_GAME);
        expect(lobby.game.size).to.be.equal(MapSize.SMALL);

        lobby = await service.createLobby(FORM_PLAYER_MOCK, MEDIUM_GAME);
        expect(lobby.game.size).to.be.equal(MapSize.MEDIUM);
        
        lobby = await service.createLobby(FORM_PLAYER_MOCK, LARGE_GAME);
        expect(lobby.game.size).to.be.equal(MapSize.LARGE);
    });
    it('should successfully delete lobby', async ()=>{
        await service.deleteLobby(LOBBY_CODE);
        const lobby = await service.getLobbyByCode(LOBBY_CODE);
        expect(lobby).to.be.null;
    });

    it('should update lobby\'s players even if duplicate', async ()=>{
        const lobby = await service.getLobbyByCode(LOBBY_CODE);
        lobby.players.push({name: 'test-2'} as FormPlayer);
        lobby.players.push({name: 'test-2'} as FormPlayer);
        const NEW_PLAYER: FormPlayer = {
            name: 'test',
            imageAvatarUrl: '',
            stats: {} as Stats,
            dice4Value: '',
            dice6Value: '',
        };
        await service.updateLobbyPlayers(lobby, NEW_PLAYER);
        expect((await service.getLobbyByCode(LOBBY_CODE)).players.length).to.be.equal(4);
    });

    it('should return null if create lobby throws an error', async ()=>{
        let generateStub = sinon.stub(service, 'generateUniqueLobbyCode').throws(new Error('DB error'));
        const lobby = await service.createLobby(FORM_PLAYER_MOCK, MOCK_GAME);
        expect(lobby).to.be.null;
        expect(generateStub.calledOnce).to.be.true;
        sinon.restore();
    });
    it('should not throw error unless lobby is locked', async ()=>{
        let lobby = await service.getLobbyByCode(LOBBY_CODE);
        expect(service.lobbyValidation.bind(service, lobby)).to.not.throw();

        service.lobbiesCollection.findOneAndUpdate({code:LOBBY_CODE}, {$set: {isLocked: true}});
        lobby = await service.getLobbyByCode(LOBBY_CODE);
        expect(()=>{service.lobbyValidation(lobby)}).to.throw('Le lobby est bloqué, vous ne pouvez pas rejoindre');
         
    });
    it('should throw error if lobby has max players', async ()=>{
        const newPlayers: FormPlayer[] = [{} as FormPlayer, {} as FormPlayer,{} as FormPlayer,{} as FormPlayer,{} as FormPlayer,{} as FormPlayer,{} as FormPlayer,];
        service.lobbiesCollection.findOneAndUpdate({code:LOBBY_CODE}, {$set: {players: newPlayers, isLocked: false}});
        const lobby = await service.getLobbyByCode(LOBBY_CODE);
        expect(()=>{service.lobbyValidation(lobby)}).to.throw('Le lobby est rempli, vous ne pouvez pas rejoindre');
    });
    it('should update lobby visibility', async ()=>{
        let lobby = await service.getLobbyByCode(LOBBY_CODE);
        expect(lobby.isLocked).to.be.false;
        await service.updateLobbyAccesibility(LOBBY_CODE, {isLocked: true});
        lobby = await service.getLobbyByCode(LOBBY_CODE);
        expect(lobby.isLocked).to.be.true;
    });
    it('should add virtual player', async ()=>{
        let lobby = await service.getLobbyByCode(LOBBY_CODE);
        service.addVirtualPlayer(lobby);
        lobby = await service.getLobbyByCode(LOBBY_CODE);
        expect(lobby.players.length).to.be.equal(2);
    });
    
});