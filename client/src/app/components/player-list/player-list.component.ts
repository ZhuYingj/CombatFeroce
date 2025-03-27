import { Component, inject, Input, OnDestroy, OnInit } from '@angular/core';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { FormPlayer } from '@common/interfaces/form-player';
import { Lobby } from '@common/interfaces/lobby';

@Component({
    selector: 'app-player-list',
    imports: [],
    templateUrl: './player-list.component.html',
    styleUrl: './player-list.component.scss',
})
export class PlayerListComponent implements OnInit, OnDestroy {
    @Input() lobby: Lobby;
    @Input() currentTurnPlayer: FormPlayer;
    player: FormPlayer;
    readonly inGameService = inject(InGameService);
    private readonly socketService = inject(SocketClientService);

    ngOnInit(): void {
        this.socketService.on('updatePlayerList', (playerList: FormPlayer[]) => {
            if (this.inGameService.lobby) {
                this.inGameService.lobby.players = playerList;
            }
        });
    }

    getPlayerbattlesWon(playerName: string): number {
        if (this.inGameService.lobby) {
            for (const player of this.inGameService.lobby.players) {
                if (player.name === playerName && player.stats.battlesWon) {
                    return player.stats.battlesWon;
                }
            }
        }
        return 0;
    }

    isOrganizer(player: FormPlayer): boolean {
        return this.lobby.host === player.name;
    }

    isAi(player: FormPlayer): boolean {
        return player.name.includes('JV');
    }

    isDisconnected(player: FormPlayer): boolean {
        if (this.inGameService.lobby) return !this.inGameService.lobby.players.some((p) => p.name === player.name);
        return false;
    }

    ngOnDestroy() {
        this.socketService.off('updatePlayerList');
    }
}
