import { Component, inject, Input, OnDestroy, OnInit } from '@angular/core';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { SocketEvents } from '@common/enums/socket-event';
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
    readonly inGameService = inject(InGameService);
    private readonly socketService = inject(SocketClientService);

    ngOnInit(): void {
        this.socketService.on(SocketEvents.UpdatePlayerList, (playerList: FormPlayer[]) => {
            if (this.inGameService.lobby) {
                this.inGameService.lobby.players = playerList;
            }
        });
    }

    getPlayerBattlesWon(playerName: string): number {
        const player = this.inGameService.playerOrder.filter((player) => player.name === playerName && player.stats.battlesWon)[0];
        return player?.stats.battlesWon ?? 0;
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
        this.socketService.off(SocketEvents.UpdatePlayerList);
    }
    isBlueTeam(player: FormPlayer){
        return this.inGameService.blueTeam.some(p => p.name === player.name);
    }
    isRedTeam(player: FormPlayer) {
        return this.inGameService.redTeam.some(p => p.name === player.name);
    }
    // hasFlag(player: FormPlayer){
    //     return player.inventory?.some(item => item.id === 9);
    // }
}
