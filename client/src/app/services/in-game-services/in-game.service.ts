import { Injectable } from '@angular/core';
import { AVATARS } from '@app/constants/form-player-constants';
import { FormPlayer } from '@app/interfaces/form-player';
import { Game } from '@common/interfaces/game';
import { Lobby } from '@common/interfaces/lobby';

@Injectable({
    providedIn: 'root',
})
export class InGameService {
    selectedGame: Game | null = null;
    selfPlayer: FormPlayer | null;
    lobby: Lobby | null;
    selectedPlayer: FormPlayer | null; 
    usedAvatars: number[] = [];

    updateUsedAvatars(playerList: FormPlayer[]) {
        this.usedAvatars = [];
        for (const player of playerList) {
            const index = AVATARS.indexOf(player.imageAvatarUrl);
            this.usedAvatars.push(index);
        }
    }     
}
