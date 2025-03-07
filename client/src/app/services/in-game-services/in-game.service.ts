import { Injectable } from '@angular/core';
import { FormPlayer } from '@app/interfaces/form-player';
import { Game } from '@common/game';
import { Lobby } from '@common/lobby';

@Injectable({
    providedIn: 'root',
})
export class InGameService {
    selectedGame: Game | null = null;
    players: FormPlayer[] = [];
    lobbyCode: string | null = null;
    isLobbyLocked: boolean = false;
    lobby: Lobby;

    selectedPlayer: string; //name of the selectedPlayer

    addPlayerToGame(player: FormPlayer | null) {
        if (player) {
            this.players.push(player);
        }
    }
}
