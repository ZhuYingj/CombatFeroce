import { Injectable } from '@angular/core';
import { FormPlayer } from '@app/interfaces/form-player';
import { Game } from '@common/game';
import { Lobby } from '@common/lobby';

@Injectable({
    providedIn: 'root',
})
export class InGameService {
    selectedGame: Game | null = null;
    selfPlayer: FormPlayer;
    lobbyCode: string | null = null;
    isLobbyLocked: boolean = false;
    lobby: Lobby;
    selectedPlayer: FormPlayer | null; 
}
