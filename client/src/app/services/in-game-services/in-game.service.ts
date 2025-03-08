import { Injectable } from '@angular/core';
import { FormPlayer } from '@app/interfaces/form-player';
import { Game } from '@common/interfaces/game';
import { Lobby } from '@common/interfaces/lobby';

@Injectable({
    providedIn: 'root',
})
export class InGameService {
    selectedGame: Game | null = null;
    selfPlayer: FormPlayer;
    lobby: Lobby;
    selectedPlayer: FormPlayer | null; 
}
