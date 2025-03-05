import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SocketClientService } from '@app/services/socket-client.service';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    imports: [RouterOutlet],
})
export class AppComponent implements OnInit {
    constructor(public socketService: SocketClientService) {}

    get socketId() {
        return this.socketService.socket.id ? this.socketService.socket.id : '';
    }

    ngOnInit(): void {
        this.connect();
    }

    connect() {
        if (!this.socketService.isSocketAlive()) {
            // console.log('Connecting to WebSocket'); // TODO
            this.socketService.connect();
            this.configureBaseSocketFeatures();
        }
    }

    configureBaseSocketFeatures() {
        this.socketService.on('connect', () => {
            // console.log(`Connexion par WebSocket sur le socket ${this.socketId}`);
        });

        this.socketService.on('disconnect', () => {
            // console.log('Disconnected from server');
        });
    }
}
