import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { FormPlayer } from '@common/interfaces/form-player';
import { Game } from '@common/interfaces/game';
import { Lobby } from '@common/interfaces/lobby';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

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

    getLobbyAccesibility(lobbyCode: string): Observable<boolean> {
        return this.http.get<boolean>(this.API_URL + "accesibility/" + lobbyCode);
    }

    createLobby(players: FormPlayer, game: Game): Observable<Lobby> {
        return this.http.post<Lobby>(this.API_URL, {playerList : players, selectedGame : game});
    }

    deleteLobby(lobbyCode: string): Observable<void> {
        return this.http.delete<void>(this.API_URL + lobbyCode);
    }

    addVirtualPlayer(lobbyCode: string): Observable<Lobby> {
        return this.http.patch<Lobby>(this.API_URL + "addVirtualPlayer/" + lobbyCode, lobbyCode);
    }

    joinLobby(lobbyCode: string, player: FormPlayer): Observable<Lobby> {
        return this.http.patch<Lobby>(this.API_URL + "join/" + lobbyCode, player);
    }

    kickPlayer(lobbyCode: string, player: FormPlayer): Observable<Lobby> {
        return this.http.patch<Lobby>(this.API_URL + "kick/" + lobbyCode, player);
    }

    updateLobbyAccesibility(lobbyCode: string, accesibility: Partial<{ [key: string]: any}>): Observable<Lobby> {
        return this.http.patch<Lobby>(this.API_URL + "lock/" + lobbyCode, accesibility);
    }
}
