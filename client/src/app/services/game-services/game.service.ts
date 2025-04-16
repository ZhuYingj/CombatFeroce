import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { GamePath } from '@app/enums/path-request-enum';
import { Game } from '@common/interfaces/game';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment.prod';

@Injectable({
    providedIn: 'root',
})
export class GameService {
    private readonly apiUrl = environment.serverUrl + GamePath.Api;
    private http = inject(HttpClient);

    getGames(isAdmin: boolean): Observable<Game[]> {
        const query = isAdmin ? '?role=admin' : '?role=user';
        return this.http.get<Game[]>(this.apiUrl + query);
    }

    getGameValidity(gameId: string, isAdmin: boolean = false): Observable<boolean> {
        return this.http.get<boolean>(this.apiUrl + GamePath.Validity + gameId, {
            headers: { xIsAdmin: String(isAdmin) },
        });
    }

    getGameById(gameId: string): Observable<Game> {
        return this.http.get<Game>(this.apiUrl + gameId);
    }

    updateGameVisibilityById(gameId: string, visibility: Partial<{ [key: string]: boolean }>): Observable<void> {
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

    validateGame(game: Partial<Game>): Observable<{ valid: boolean; errorMessages?: string[] }> {
        return this.http.post<{ valid: boolean; errorMessages?: string[] }>(this.apiUrl + GamePath.ValidateGame, game);
    }
}
