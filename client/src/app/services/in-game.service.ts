import { Injectable } from '@angular/core';
import { FormPlayer } from '@app/interfaces/form-player';
import { Game } from '@app/interfaces/game';

@Injectable({
    providedIn: 'root',
})
export class InGameService {
    selectedGame: Game | null = null;
    players: FormPlayer[] = [];
    codeAcess: string | null = null;

    addPlayerToGame(player: FormPlayer | null) {
        if (player) {
            this.players.push(player);
        }
    }
}
