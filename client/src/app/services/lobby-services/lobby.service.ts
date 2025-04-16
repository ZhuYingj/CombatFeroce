import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { LobbyPath } from '@app/enums/path-request-enum';
import { FormPlayer } from '@common/interfaces/form-player';
import { Game } from '@common/interfaces/game';
import { Lobby } from '@common/interfaces/lobby';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment.prod';

@Injectable({
    providedIn: 'root',
})
export class LobbyService {
    private readonly apiUrl = environment.serverUrl + LobbyPath.Api;
    private http = inject(HttpClient);

    getLobbies(): Observable<Lobby[]> {
        return this.http.get<Lobby[]>(this.apiUrl);
    }

    getLobbyByCode(lobbyCode: string): Observable<Lobby> {
        return this.http.get<Lobby>(this.apiUrl + lobbyCode);
    }

    getLobbyAccesibility(lobbyCode: string): Observable<boolean> {
        return this.http.get<boolean>(this.apiUrl + LobbyPath.Accesibility + lobbyCode);
    }

    createLobby(players: FormPlayer, game: Game): Observable<Lobby> {
        return this.http.post<Lobby>(this.apiUrl, { playerList: players, selectedGame: game });
    }

    deleteLobby(lobbyCode: string): Observable<void> {
        return this.http.delete<void>(this.apiUrl + lobbyCode);
    }

    addVirtualPlayer(lobbyCode: string, usedAvatars: number[]): Observable<Lobby> {
        return this.http.patch<Lobby>(this.apiUrl + LobbyPath.AddVirtualPlayer, { lobbyCode, usedAvatars });
    }

    joinLobby(lobbyCode: string, player: FormPlayer): Observable<Lobby> {
        return this.http.patch<Lobby>(this.apiUrl + LobbyPath.Join + lobbyCode, player);
    }

    kickPlayer(lobbyCode: string, player: FormPlayer): Observable<Lobby> {
        return this.http.patch<Lobby>(this.apiUrl + LobbyPath.Kick + lobbyCode, player);
    }

    updateLobbyAccesibility(lobbyCode: string, accesibility: Partial<{ [key: string]: boolean }>): Observable<Lobby> {
        return this.http.patch<Lobby>(this.apiUrl + LobbyPath.Lock + lobbyCode, accesibility);
    }

    updateAiType(lobbyCode: string, player: FormPlayer, type: string): Observable<FormPlayer> {
        return this.http.patch<FormPlayer>(this.apiUrl + LobbyPath.ChangeTypeAi, { lobbyCode, player, type });
    }
}
