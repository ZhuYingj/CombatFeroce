import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MIN_PLAYERS } from '@common/constants/constants';
import { FORM_PLAYER_AI_MOCK, FORM_PLAYER_MOCK } from '@common/constants/form-player-constants';
import { MOCK_GAME, MOCK_LOBBY } from '@common/constants/mock-constants';
import { AiType } from '@common/enums/form-player-enum';
import { Lobby } from '@common/interfaces/lobby';
import { LobbyService } from './lobby.service';

describe('LobbyService', () => {
    let service: LobbyService;
    let httpMock: HttpTestingController;
    const MAX_PLAYERS = 6;
    const mockResponse = { ...MOCK_LOBBY, players: [FORM_PLAYER_MOCK] };
    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [],
            providers: [LobbyService, provideHttpClient(), provideHttpClientTesting()],
        });
        service = TestBed.inject(LobbyService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should get all lobbies', () => {
        service.getLobbies().subscribe((lobbies) => {
            expect(lobbies.length).toBe(1);
            expect(lobbies[0].code).toBe(MOCK_LOBBY.code);
        });

        const req = httpMock.expectOne(`${service['apiUrl']}`);
        expect(req.request.method).toBe('GET');
        req.flush([MOCK_LOBBY]);
    });

    it('should get lobby by code', () => {
        service.getLobbyByCode(MOCK_LOBBY.code).subscribe((lobby) => {
            expect(lobby).toEqual(MOCK_LOBBY);
        });

        const req = httpMock.expectOne(`${service['apiUrl']}${MOCK_LOBBY.code}`);
        expect(req.request.method).toBe('GET');
        req.flush(MOCK_LOBBY);
    });

    it('should get lobby accesibility', () => {
        service.getLobbyAccesibility(MOCK_LOBBY.code).subscribe((accesibility) => {
            expect(accesibility).toBe(false);
        });

        const req = httpMock.expectOne(`${service['apiUrl']}accesibility/${MOCK_LOBBY.code}`);
        expect(req.request.method).toBe('GET');
        req.flush(false);
    });

    it('should create lobby', () => {
        service.createLobby(FORM_PLAYER_MOCK, MOCK_GAME).subscribe((lobby) => {
            expect(lobby).toBeTruthy();
            expect(lobby.players).toEqual([FORM_PLAYER_MOCK]);
            expect(lobby.host).toBe(FORM_PLAYER_MOCK.name);
            expect(lobby.game).toEqual(MOCK_GAME);
        });

        const req = httpMock.expectOne(`${service['apiUrl']}`);
        expect(req.request.method).toBe('POST');

        const mockResponseLobby: Lobby = {
            code: '1234',
            players: [FORM_PLAYER_MOCK],
            host: FORM_PLAYER_MOCK.name,
            game: MOCK_GAME,
            isLocked: false,
            minPlayers: MIN_PLAYERS,
            maxPlayers: MAX_PLAYERS,
        };
        req.flush(mockResponseLobby);
    });

    it('should delete a lobby', () => {
        service.deleteLobby(MOCK_LOBBY.code).subscribe((response) => {
            expect(response).toBeNull();
        });
        const req = httpMock.expectOne(`${service['apiUrl']}${MOCK_LOBBY.code}`);
        expect(req.request.method).toBe('DELETE');
        req.flush(null);
    });

    it('should add virtual player to lobby', () => {
        const mockUsedAvatar = [0];
        service.addVirtualPlayer(MOCK_LOBBY.code, mockUsedAvatar).subscribe((lobby) => {
            expect(lobby).toBeTruthy();
        });
        const req = httpMock.expectOne(`${service['apiUrl']}addVirtualPlayer`);
        expect(req.request.method).toBe('PATCH');
        req.flush(mockResponse);
    });

    it('should join lobby', () => {
        service.joinLobby(MOCK_LOBBY.code, FORM_PLAYER_MOCK).subscribe((lobby) => {
            expect(lobby).toBeTruthy();
        });
        const req = httpMock.expectOne(`${service['apiUrl']}join/${MOCK_LOBBY.code}`);
        expect(req.request.method).toBe('PATCH');
        req.flush(mockResponse);
    });

    it('should kick player from lobby', () => {
        const mockResponseLobby = { ...MOCK_LOBBY, players: [] };
        service.kickPlayer(MOCK_LOBBY.code, FORM_PLAYER_MOCK).subscribe((lobby) => {
            expect(lobby).toBeTruthy();
        });
        const req = httpMock.expectOne(`${service['apiUrl']}kick/${MOCK_LOBBY.code}`);
        expect(req.request.method).toBe('PATCH');
        req.flush(mockResponseLobby);
    });

    it('should update lobby accesibility', () => {
        const mockAccessibility = { isLocked: true };
        const mockResponseLobby: Lobby = { ...MOCK_LOBBY, isLocked: true };
        service.updateLobbyAccesibility(MOCK_LOBBY.code, mockAccessibility).subscribe((lobby) => {
            expect(lobby).toBeTruthy();
            expect(lobby.isLocked).toBe(true);
        });
        const req = httpMock.expectOne(`${service['apiUrl']}lock/${MOCK_LOBBY.code}`);
        expect(req.request.method).toBe('PATCH');
        req.flush(mockResponseLobby);
    });

    it('should update AI type for virtual player', () => {
        const player = { ...FORM_PLAYER_MOCK, type: AiType.Aggressive };
        const updatedPlayer = { ...player, type: AiType.Defensive };
        service.updateAiType(MOCK_LOBBY.code, FORM_PLAYER_AI_MOCK, AiType.Defensive).subscribe((response) => {
            expect(response).toEqual(updatedPlayer);
        });

        const req = httpMock.expectOne(`${service['apiUrl']}changeTypeAi`);
        expect(req.request.method).toBe('PATCH');
        expect(req.request.body.type).toEqual(updatedPlayer.type);

        req.flush(updatedPlayer);
    });
});
