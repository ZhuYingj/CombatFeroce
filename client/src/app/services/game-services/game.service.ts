import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Game } from '@app/interfaces/game';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class GameService {

  private readonly API_URL = 'http://localhost:3000/api/games/';

  constructor(private http:HttpClient){}

  getGames(): Observable<Game[]> {
    return this.http.get<Game[]>(this.API_URL);
  }

  getGameById(id: string): Observable<Game> {
    return this.http.get<Game>(this.API_URL + 'id/' + id);
  }

  getGameByName(name: string): Observable<Game> {
    return this.http.get<Game>(this.API_URL + 'name/' + name);
  }

  addGame(game: Game): Observable<Game> {
    return this.http.post<Game>(this.API_URL, game);
  }

  deleteGame(id: string): Observable<void> {
    return this.http.delete<void>(this.API_URL + id);
  }

  deleteGameByName(name: string): Observable<void> {
    return this.http.delete<void>(this.API_URL + 'name/' + name);
  }
}
