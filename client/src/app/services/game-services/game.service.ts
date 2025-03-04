import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Game } from '@app/interfaces/game';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
    providedIn: 'root',
})
export class GameService {
    private readonly API_URL = environment.serverUrl;
    private http = inject(HttpClient);
    
    getGames(isAdmin: boolean): Observable<Game[]> {
        const query = isAdmin ? '?role=admin' : '?role=user';
        return this.http.get<Game[]>(this.API_URL + query);
    }

    getGameValidity(gameId: string, isAdmin: boolean = false): Observable<boolean> {
        return this.http.get<boolean>(this.API_URL + 'validity/' + gameId, {
            headers: { xIsAdmin: String(isAdmin) },
        });
    }

    getGameById(gameId: string): Observable<Game> {
        return this.http.get<Game>(this.API_URL + gameId);
    }

    updateGameVisibilityById(gameId: string, visibility: Partial<{ [key: string]: unknown }>): Observable<void> {
        return this.http.patch<void>(this.API_URL + gameId, visibility);
    }

    addGame(game: Game): Observable<Game> {
        return this.http.post<Game>(this.API_URL, game);
    }

    updateGame(game: Game): Observable<Game> {
        return this.http.put<Game>(this.API_URL + game.id, game);
    }

    deleteGame(gameId: string): Observable<void> {
        return this.http.delete<void>(this.API_URL + gameId);
    }

    validateGame(game: Partial<Game>): Observable<{ valid: boolean; errors?: unknown }> {
        return this.http.post<{ valid: boolean; errors?: unknown }>(this.API_URL + 'validateGame', game);
    }
}
