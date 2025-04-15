/* eslint-disable @typescript-eslint/no-explicit-any */
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { SocketTestHelper } from '@app/classes/socket-test-helper';
import { GlobalStats } from '@common/interfaces/global-stats';
import { PlayerStats } from '@common/interfaces/players-stats';
import { Socket } from 'socket.io-client';
import { StatisticsService } from '@app/services/statistics-service/statistics.service';
import { SocketClientService } from './socket-client.service';
import SpyObj = jasmine.SpyObj;

describe('SocketClientService', () => {
    let service: SocketClientService;
    let routerSpy: SpyObj<Router>;
    let statisticsServiceSpy: SpyObj<StatisticsService>;

    const mockGlobalStats: GlobalStats = {
        gameDuration: '00:15:30',
        totalTurns: 5,
        globalPercentageTilesVisited: 65.8,
        percentageDoorUsed: 3,
        numberOfPlayersWithFlag: 2,
        doorToggleCounter: 1,
    };

    const mockPlayerStats: PlayerStats[] = [
        {
            name: 'Player1',
            battleCount: 1,
            evadeCount: 2,
            victoryCount: 3,
            defeatCount: 4,
            totalHealthLost: 5,
            totalDamageDealt: 6,
            totalItemsPicked: 7,
            percentageTilesVisited: 8,
        },
    ];

    beforeEach(() => {
        TestBed.configureTestingModule({});
        routerSpy = jasmine.createSpyObj('Router', ['navigate']);
        statisticsServiceSpy = jasmine.createSpyObj('StatisticsService', ['resetStats']);
        TestBed.configureTestingModule({
            providers: [
                SocketClientService,
                { provide: Router, useValue: routerSpy },
                { provide: StatisticsService, useValue: statisticsServiceSpy },
            ],
        });
        service = TestBed.inject(SocketClientService);
        service.socket = new SocketTestHelper() as unknown as Socket;
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should connect', () => {
        service.connect();
        expect(service.socket).toBeTruthy();
        expect(routerSpy.navigate).toHaveBeenCalledWith(['/home']);
    });

    it('should connect and navigate to home if users are not on home page before server is started', () => {
        service.connect();
        service.socket.listeners('connect')[0]();
        expect(routerSpy.navigate).toHaveBeenCalledWith(['/home']);
    });

    it('should disconnect', () => {
        const spy = spyOn(service.socket, 'disconnect');
        service.disconnect();
        expect(spy).toHaveBeenCalled();
    });

    it('isSocketAlive should return true if the socket is still connected', () => {
        service.socket.connected = true;
        const isAlive = service.isSocketAlive();
        expect(isAlive).toBeTruthy();
    });

    it('isSocketAlive should return false if the socket is no longer connected', () => {
        service.socket.connected = false;
        const isAlive = service.isSocketAlive();
        expect(isAlive).toBeFalsy();
    });

    it('isSocketAlive should return false if the socket is not defined', () => {
        (service.socket as unknown) = undefined;
        const isAlive = service.isSocketAlive();
        expect(isAlive).toBeFalsy();
    });

    it('should call socket.on with an event', () => {
        const event = 'helloWorld';
        // eslint-disable-next-line @typescript-eslint/no-empty-function
        const action = () => {};
        const spy = spyOn(service.socket, 'on');
        service.on(event, action);
        expect(spy).toHaveBeenCalledWith(event, action);
    });

    it('should call emit with data when using send', () => {
        const event = 'helloWorld';
        const data = 42;
        const spy = spyOn(service.socket, 'emit');
        service.send(event, data);
        expect(spy).toHaveBeenCalledWith(event, data);
    });

    it('should call emit without data when using send if data is undefined', () => {
        const event = 'helloWorld';
        const data = undefined;
        const spy = spyOn(service.socket, 'emit');
        service.send(event, data);
        expect(spy).toHaveBeenCalledWith(event);
    });

    it('should close socket for event', () => {
        const event = 'helloWorld';
        spyOn(service.socket, 'off');
        service.off(event);
        expect(service.socket.off).toHaveBeenCalledWith(event);
    });

    it('should update stats on game ending', () => {
        statisticsServiceSpy.stats = {} as GlobalStats;
        statisticsServiceSpy.playerStats = [];
        spyOn(service.socket, 'on');
        service.connect();
        const endGameStatsCallback = service.socket.listeners('endGameStats')[0];
        endGameStatsCallback(mockGlobalStats, mockPlayerStats);
        expect(statisticsServiceSpy.playerStats.length).toBe(1);
        expect(statisticsServiceSpy.playerStats[0].name).toBe('Player1');
        expect(statisticsServiceSpy.playerStats[0].evadeCount).toBe(2);
    });
});
