import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Game } from '@common/interfaces/game';
import { GameService } from './game.service';

describe('GameService', () => {
    let service: GameService;
    let httpMock: HttpTestingController;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [],
            providers: [GameService, provideHttpClient(), provideHttpClientTesting()],
        });
        service = TestBed.inject(GameService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should fetch games for admin', () => {
        const dummyGames = [
            { id: '1', name: 'Game 1' },
            { id: '2', name: 'Game 2' },
        ] as Game[];
        service.getGames(true).subscribe((games) => {
            expect(games.length).toBe(2);
            expect(games).toEqual(dummyGames);
        });

        const req = httpMock.expectOne(`${service['API_URL']}?role=admin`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyGames);
    });

    it('should fetch games for user', () => {
        const dummyGames = [{ id: '1', name: 'Game 1', isVisible: true }] as Game[];
        service.getGames(false).subscribe((games) => {
            expect(games.length).toBe(1);
            expect(games).toEqual(dummyGames);
        });

        const req = httpMock.expectOne(`${service['API_URL']}?role=user`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyGames);
    });

    it('should fetch game by id', () => {
        const dummyGame = { id: '1', name: 'Game 1', isVisible: true } as Game;
        service.getGameById('1').subscribe((game) => {
            expect(game).toEqual(dummyGame);
        });

        const req = httpMock.expectOne(`${service['API_URL']}${dummyGame.id}`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyGame);
    });

    it('should validate game', () => {
        const dummyResponse = { valid: true };
        service.validateGame({ name: 'Game 1' }).subscribe((response) => {
            expect(response).toEqual(dummyResponse);
        });

        const req = httpMock.expectOne(`${service['API_URL']}validateGame`);
        expect(req.request.method).toBe('POST');
        req.flush(dummyResponse);
    });

    it('should add a new game', () => {
        const newGame = { id: '3', name: 'Game 3' } as Game;
        service.addGame(newGame).subscribe((game) => {
            expect(game).toEqual(newGame);
        });

        const req = httpMock.expectOne(`${service['API_URL']}`);
        expect(req.request.method).toBe('POST');
        req.flush(newGame);
    });

    it('should update a game', () => {
        const updatedGame = { id: '1', name: 'Updated Game' } as Game;
        service.updateGame(updatedGame).subscribe((game) => {
            expect(game).toEqual(updatedGame);
        });

        const req = httpMock.expectOne(`${service['API_URL']}${updatedGame.id}`);
        expect(req.request.method).toBe('PUT');
        req.flush(updatedGame);
    });

    it('should delete a game', () => {
        const gameId = '1';
        service.deleteGame(gameId).subscribe((response) => {
            expect(response).toBeNull();
        });

        const req = httpMock.expectOne(`${service['API_URL']}${gameId}`);
        expect(req.request.method).toBe('DELETE');
        req.flush(null);
    });

    it('should update game visibility', () => {
        const gameId = '1';
        service.updateGameVisibilityById(gameId, { visible: true }).subscribe((response) => {
            expect(response).toBeNull();
        });

        const req = httpMock.expectOne(`${service['API_URL']}${gameId}`);
        expect(req.request.method).toBe('PATCH');
        req.flush(null);
    });

    it('should check game validity if admin', () => {
        const gameId = '1';
        service.getGameValidity(gameId, true).subscribe((isValid) => {
            expect(isValid).toBe(true);
            expect(req.request.headers.has('xIsAdmin')).toBeTrue();
            expect(req.request.headers.get('xIsAdmin')).toBe('true');
        });

        const req = httpMock.expectOne(`${service['API_URL']}validity/${gameId}`);
        expect(req.request.method).toBe('GET');
        req.flush(true);
    });

    it('should check game validity if not admin', () => {
        const gameId = '1';
        service.getGameValidity(gameId).subscribe((isValid) => {
            expect(isValid).toBe(true);
            expect(req.request.headers.has('xIsAdmin')).toBeTrue();
            expect(req.request.headers.get('xIsAdmin')).toBe('false');
        });

        const req = httpMock.expectOne(`${service['API_URL']}validity/${gameId}`);
        expect(req.request.method).toBe('GET');
        req.flush(true);
    });
});
