import { Application } from '@app/app';
import { SocketManager } from '@app/services/socket-manager-service/socket-manager.service';
import * as http from 'http';
import { AddressInfo } from 'net';
import * as io from 'socket.io';
import { Service } from 'typedi';
import { ClassicGameService } from './services/classic-game-service/classic-game.service';
import { DatabaseService } from './services/database-services/database.service';
import { LobbiesService } from './services/lobbies-services/lobbies.service';
import { VirtualPlayerService } from './services/virtual-player-services/virtual-player.service';

@Service()
export class Server {
    private static readonly appPort: string | number | boolean = Server.normalizePort(process.env.PORT || '3000');
    // eslint-disable-next-line @typescript-eslint/no-magic-numbers
    private static readonly baseDix: number = 10;
    private server: http.Server;
    private lobbiesService: LobbiesService;
    private socketManager: SocketManager;
    private databaseService: DatabaseService;
    private classicGameService: ClassicGameService;
    private virtualPlayerService: VirtualPlayerService;

    constructor(private readonly application: Application) {}

    private static normalizePort(val: number | string): number | string | boolean {
        const port: number = typeof val === 'string' ? parseInt(val, this.baseDix) : val;
        return isNaN(port) ? val : port >= 0 ? port : false;
    }
    init(): void {
        this.application.app.set('port', Server.appPort);

        this.server = http.createServer(this.application.app);
        this.databaseService = new DatabaseService();
        this.lobbiesService = new LobbiesService(this.databaseService);
        this.classicGameService = new ClassicGameService();

        const socketServer = new io.Server(this.server, {
            cors: { origin: '*', methods: ['GET', 'POST'] },
        });

        this.virtualPlayerService = new VirtualPlayerService(socketServer, this.classicGameService);
        this.socketManager = new SocketManager(socketServer, this.lobbiesService, this.classicGameService, this.virtualPlayerService);

        this.server.listen(Server.appPort);
        this.server.on('error', (error: NodeJS.ErrnoException) => this.onError(error));
        this.server.on('listening', () => this.onListening());

        this.socketManager.handleSockets();
    }

    private onError(error: NodeJS.ErrnoException): void {
        if (error.syscall !== 'listen') {
            throw error;
        }
        const bind: string = typeof Server.appPort === 'string' ? 'Pipe ' + Server.appPort : 'Port ' + Server.appPort;
        switch (error.code) {
            case 'EACCES':
                // eslint-disable-next-line no-console
                console.error(`${bind} requires elevated privileges`);
                process.exit(1);
                break;
            case 'EADDRINUSE':
                // eslint-disable-next-line no-console
                console.error(`${bind} is already in use`);
                process.exit(1);
                break;
            default:
                throw error;
        }
    }

    /**
     * Se produit lorsque le serveur se met à écouter sur le port.
     */
    private onListening(): void {
        const addr = this.server.address() as AddressInfo;
        const bind: string = typeof addr === 'string' ? `pipe ${addr}` : `port ${addr.port}`;
        // eslint-disable-next-line no-console
        console.log(`Listening on ${bind}`);
    }
}
