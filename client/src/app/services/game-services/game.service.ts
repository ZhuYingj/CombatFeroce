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
        const query = isAdmin ? "?role=admin" : "?role=user";
        return this.http.get<Game[]>(this.apiUrl + query);
    }

    getGameValidity(gameId: string): Observable<boolean> {
        return this.http.get<boolean>(this.apiUrl + gameId);
    }

    addGame(game: Game): Observable<Game> {
        return this.http.post<Game>(this.apiUrl, game);
    }
}
