import { Injectable } from '@angular/core';
import { FormPlayer } from '@app/interfaces/form-player';
import { Game } from '@app/interfaces/game';

@Injectable({
    providedIn: 'root',
})
export class InGameService {
    private selectedGame: Game | null = null;
    private players: FormPlayer[] = [];
    private codeAcess: string | null = null;

    setSelectedGame(game: Game | null): void {
        this.selectedGame = game;
    }

    getSelectedGame(): Game | null {
        return this.selectedGame;
    }

    clearSelectedGame(): void {
        this.selectedGame = null;
    }

    setCodeAccess(codeAccess: string) {
        this.codeAcess = codeAccess;
    }

    getCodeAccess(): string | null {
        return this.codeAcess;
    }

    addPlayerToGame(player: FormPlayer | null) {
        if (player) {
            this.players.push(player);
        }
    }

    getPlayers(): FormPlayer[] | null {
        return this.players;
    }
}
