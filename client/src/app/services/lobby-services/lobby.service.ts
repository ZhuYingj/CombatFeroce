import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Lobby } from '@common/lobby';
import { FormPlayer } from '@app/interfaces/form-player';

@Injectable({
    providedIn: 'root',
})
export class LobbyService {
    private readonly API_URL = environment.serverUrl + '/api/lobbies/';
    private http = inject(HttpClient);

    getLobbies(): Observable<Lobby[]> {
        return this.http.get<Lobby[]>(this.API_URL);
    }

    getLobbyByCode(lobbyCode: string): Observable<Lobby> {
        return this.http.get<Lobby>(this.API_URL + lobbyCode);
    }

    createLobby(players: FormPlayer[]): Observable<Lobby> {
        return this.http.post<Lobby>(this.API_URL, players);
    }

    deleteLobby(lobbyCode: string): Observable<void> {
        return this.http.delete<void>(this.API_URL + lobbyCode);
    }

    joinLobby(lobbyCode: string, player: FormPlayer): Observable<Lobby> {
        return this.http.patch<Lobby>(this.API_URL + lobbyCode, player);
    }

    updateLobbyAccesibility(lobbyCode: string, accesibility: Partial<{ [key: string]: any}>): Observable<Lobby> {
        return this.http.patch<Lobby>(this.API_URL + "lock/" + lobbyCode, accesibility);
    }

    updateGameVisibilityById(gameId: string, visibility: Partial<{ [key: string]: any }>): Observable<void> {
        return this.http.patch<void>(this.API_URL + gameId, visibility);
    }

}
