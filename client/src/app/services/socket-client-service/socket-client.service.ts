import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { io, Socket } from 'socket.io-client';
import { environment } from 'src/environments/environment.prod';

@Injectable({
    providedIn: 'root',
})
export class SocketClientService {
    socket: Socket;
    private router = inject(Router);

    isSocketAlive() {
        return this.socket && this.socket.connected;
    }

    connect(): void {
        this.socket = io(environment.serverUrl, { transports: ['websocket'], upgrade: false });
        this.router.navigate(['/home']);
    }

    disconnect(): void {
        this.socket.disconnect();
    }

    on<T>(event: string, callback: (data: T) => void): void {
        this.socket.on(event, callback);
    }

    send<T>(event: string, data?: T, callback?: () => void): void {
        this.socket.emit(event, ...[data, callback].filter((x) => x));
    }
    
    off(event: string): void {
        this.socket.off(event);
    }
}
