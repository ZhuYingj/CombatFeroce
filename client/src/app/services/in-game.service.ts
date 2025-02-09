import { Injectable } from '@angular/core';
import { FormPlayer } from '@app/interfaces/form-player';
import { Game } from '@app/interfaces/game';

@Injectable({
    providedIn: 'root',
})
export class InGameService {
    public selectedGame: Game | null = null;
    public players: FormPlayer[] = [];
    public codeAcess: string | null = null;

    addPlayerToGame(player: FormPlayer | null) {
        if (player) {
            this.players.push(player);
        }
    }

}
