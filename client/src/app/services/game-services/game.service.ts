import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Game } from '@app/interfaces/game';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class GameService {
    private readonly apiUrl = 'http://localhost:3000/api/games/';

    constructor(private http: HttpClient) {}

    getGames(isAdmin: boolean): Observable<Game[]> {
        const query = isAdmin ? '?role=admin' : '?role=user';
        return this.http.get<Game[]>(this.apiUrl + query);
    }

    getGameValidity(gameId: string, isAdmin: boolean): Observable<boolean> {
        return this.http.get<boolean>(this.apiUrl + 'validity/' + gameId, {
            headers: { 'X-Is-Admin': String(isAdmin) },
        });
    }

    getGameById(gameId: string): Observable<Game> {
        return this.http.get<Game>(this.apiUrl + gameId);
    }

    updateGameVisibilityById(gameId: string, visibility: Partial<{ [key: string]: unknown }>): Observable<void> {
        return this.http.patch<void>(this.apiUrl + gameId, visibility);
    }

    addGame(game: Game): Observable<Game> {
        return this.http.post<Game>(this.apiUrl, game);
    }

    updateGame(game: Game): Observable<Game> {
        return this.http.put<Game>(this.apiUrl + game.id, game);
    }

    deleteGame(gameId: string): Observable<void> {
        return this.http.delete<void>(this.apiUrl + gameId);
    }

    validateMap(game: Game): Observable<boolean> {
        return this.http.post<boolean>(this.apiUrl, game);
    }

    validateGameAttributes(game: Partial<Game>): Observable<{ valid: boolean; errors?: unknown }> {
        return this.http.post<{ valid: boolean; errors?: unknown }>(this.apiUrl + 'validate-game/', game);
    }
}
