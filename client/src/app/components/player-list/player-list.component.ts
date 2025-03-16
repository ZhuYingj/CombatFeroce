import { Component, inject, Input, OnInit, OnDestroy } from '@angular/core';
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
    @Input() player: FormPlayer;
    initialPlayers: FormPlayer[];
    readonly inGameService = inject(InGameService);
    private readonly socketService = inject(SocketClientService);
    ngOnInit(): void {
        if (this.inGameService.lobby) {
            this.initialPlayers = [...this.inGameService.lobby.players];
        }

        this.socketService.on('updatePlayerList', (playerList: FormPlayer[]) => {
            if (this.inGameService.lobby) {
                this.inGameService.lobby.players = playerList;
            }
        });
    }

    isOrganizer(player: FormPlayer): boolean {
        return this.lobby.host === player.name;
    }

    isAi(player: FormPlayer): boolean {
        return player.name.includes('AI');
    }

    isDisconnected(player: FormPlayer): boolean {
        return !this.inGameService.lobby!.players.some((p) => p.name === player.name);
    }

    ngOnDestroy() {
        this.socketService.off('updatePlayerList');
    }
}
