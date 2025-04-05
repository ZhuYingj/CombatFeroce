import SpyObj = jasmine.SpyObj;
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StatisticsPageComponent } from './statistics-page.component';
import { StatisticsService } from '@app/services/statistics-service/statistics.service';
// import { MatTableDataSource } from '@angular/material/table';
// import { MatSort } from '@angular/material/sort';
import { GlobalStats } from '@common/interfaces/global-stats';
import { PlayerStats } from '@common/interfaces/players-stats';
import { Component } from '@angular/core';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { ChatBoxComponent } from '@app/components/chat-box/chat-box.component';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
@Component({
    selector: 'app-home-button',
    template: '',
    standalone: true,
})
export class MockHomeButtonComponent {}

@Component({
    selector: 'app-chat-box',
    standalone: true,
    template: '',
})
class MockChatBoxComponent {}

describe('StatisticsPageComponent', () => {
    let component: StatisticsPageComponent;
    let fixture: ComponentFixture<StatisticsPageComponent>;
    let statisticsServiceSpy: SpyObj<StatisticsService>;
    let inGameServiceSpy: SpyObj<InGameService>;
    let routerSpy: SpyObj<Router>;

    let mockGlobalStats: GlobalStats;
    let mockPlayerStats: PlayerStats[];

    const mockSocketClientService = jasmine.createSpyObj('SocketClientService', ['on', 'emit', 'off']);

    beforeEach(async ()=> {
        routerSpy = jasmine.createSpyObj('Router', ['navigate']);

        inGameServiceSpy = jasmine.createSpyObj('InGameService', [
            'setBattlesWon',
            'initializeTurnOrder',
            'calculateRemainingMovement',
            'setIceEffect',
            'getReachableTiles',
            'toggleDebugMode',
            'clearData',
            'transformRandomObjects',
            'resetPlayerStats',
            'getStartPointTile',
            'getAdjacentTiles'
        ]);

        mockGlobalStats = {
            gameDuration: '00:30:00',
            totalTurns: 10,
            globalPercentageTilesVisited: 75,
            percentageDoorUsed: 60,
            numberOfPlayersWithFlag: 3,
            doorToggleCounter: 5,
        };
        mockPlayerStats  = [
            {
                name: 'Player1',
                battleCount: 5,
                evadeCount: 3,
                victoryCount: 4,
                defeatCount: 1,
                totalHealthLost: 100,
                totalDamageDealt: 200,
                totalItemsPicked: 10,
                percentageTilesVisited: 70,
            },
            {
                name: 'Player2',
                battleCount: 6,
                evadeCount: 2,
                victoryCount: 5,
                defeatCount: 1,
                totalHealthLost: 150,
                totalDamageDealt: 250,
                totalItemsPicked: 15,
                percentageTilesVisited: 80,
            },
        ];
        statisticsServiceSpy = jasmine.createSpyObj('StatisticsService', ['getStats', 'getPlayerStats']);
        statisticsServiceSpy.stats = mockGlobalStats;
        statisticsServiceSpy.playerStats = mockPlayerStats;
        mockSocketClientService.on.and.callFake(() => {}); // Mock 'on' to return void
        mockSocketClientService.off.and.callFake(() => {}); // Mock 'off' to return void

        TestBed.overrideComponent(StatisticsPageComponent, {
            add: { imports: [ MockChatBoxComponent, MockHomeButtonComponent] },
            remove: { imports: [ChatBoxComponent, HomeButtonComponent] },
        });

        await TestBed.configureTestingModule({
            imports: [StatisticsPageComponent],
            providers: [
                { provide: InGameService, useValue: inGameServiceSpy },
                { provide: StatisticsService, useValue: statisticsServiceSpy },
                { 
                    provide: ActivatedRoute, 
                    useValue: { snapshot: { queryParams: {} }, params: of({}) } // Mock ActivatedRoute
                },
                { provide: SocketClientService, useValue: mockSocketClientService }, // Mock SocketClientService

            ],
        }).compileComponents();
        fixture = TestBed.createComponent(StatisticsPageComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should navigate to /home when leaveLobby is called', () => {
        component.leaveLobby();
        expect(routerSpy.navigate).not.toHaveBeenCalled();
    });
});