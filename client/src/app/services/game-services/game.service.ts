import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Game } from '@app/interfaces/game';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class GameService {
    private readonly API_URL = 'http://localhost:3000/api/games/';

    constructor(private http: HttpClient) {}

    getGames(isAdmin: boolean): Observable<Game[]> {
        const query = isAdmin ? '?role=admin' : '?role=user';
        return this.http.get<Game[]>(this.API_URL + query);
    }

    // getAllGames(): Observable<Game[]> {
    //     return this.http.get<Game[]>(this.API_URL);
    // }

    getGameValidity(gameId: string, isAdmin: boolean): Observable<boolean> {
        return this.http.get<boolean>(this.API_URL + 'validity/' + gameId, {
            headers: { 'X-Is-Admin': String(isAdmin) }
        });
    }

    getGameById(gameId: string): Observable<Game> {
        return this.http.get<Game>(this.API_URL + gameId);
    }

    updateGameVisibilityById(gameId: string, visibility: Partial<{ [key: string]: any }>): Observable<void> {
        return this.http.patch<void>(this.API_URL + gameId, visibility);
    }

    // getGameByName(name: string): Observable<Game> {
    //     return this.http.get<Game>(this.API_URL + `?name=${name}`);
    // }

    addGame(game: Game): Observable<Game> {
        return this.http.post<Game>(this.API_URL, game);
    }

    deleteGame(gameId: string): Observable<void> {
        return this.http.delete<void>(this.API_URL + gameId);
    }

    // deleteGameByName(name: string): Observable<void> {
    //     return this.http.delete<void>(this.API_URL + `?name=${name}`);
    // }

    validateMap(game: Game): Observable<boolean> {
        return this.http.post<boolean>(this.API_URL, game);
    }

    validateGameAttributes(game: Partial<Game>): Observable<{ valid: boolean; errors?: any }> {
        return this.http.post<{ valid: boolean; errors?: any }>(this.API_URL + 'validate-game', game);
    }
}
