import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { SocketEvents } from '@common/enums/socket-event';
import { GlobalStats } from '@common/interfaces/global-stats';
import { PlayerStats } from '@common/interfaces/players-stats';
import { io, Socket } from 'socket.io-client';
import { environment } from 'src/environments/environment';
import { StatisticsService } from '@app/services/statistics-service/statistics.service';

@Injectable({
    providedIn: 'root',
})
export class SocketClientService {
    socket: Socket;
    statisticsService = inject(StatisticsService);
    private router = inject(Router);

    isSocketAlive() {
        return this.socket && this.socket.connected;
    }

    connect(): void {
        this.socket = io(environment.serverUrl, { transports: ['websocket'], upgrade: false, reconnection: true });
        this.router.navigate(['/home']);
        this.socket.on(SocketEvents.Connect, () => {
            this.router.navigate(['/home']);
        });
        this.configureStatsSocketFeatures();
    }

    configureStatsSocketFeatures(): void {
        this.socket.on(SocketEvents.EndGameStats, (globalStats: GlobalStats, playerStats: PlayerStats[]) => {
            this.statisticsService.stats = globalStats;
            this.statisticsService.playerStats = playerStats;
        });
    }

    disconnect(): void {
        this.socket.disconnect();
    }

    on<T>(event: string, callback: (data: T) => void): void {
        this.socket.on(event, callback);
    }

    /* eslint-disable-next-line @typescript-eslint/ban-types */ // Provient du cours
    send<T>(event: string, data?: T, callback?: Function): void {
        this.socket.emit(event, ...[data, callback].filter((x) => x));
    }

    off(event: string): void {
        this.socket.off(event);
    }
}
