import SpyObj = jasmine.SpyObj;
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { ChatBoxComponent } from '@app/components/chat-box/chat-box.component';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { StatisticsService } from '@app/services/statistics-service/statistics.service';
import { of } from 'rxjs';
import { StatisticsPageComponent } from './statistics-page.component';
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

    const mockGlobalStats = {
        gameDuration: '00:30:00',
        totalTurns: 10,
        globalPercentageTilesVisited: 75,
        percentageDoorUsed: 60,
        numberOfPlayersWithFlag: 3,
        doorToggleCounter: 5,
    };
    const mockPlayerStats = [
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
    beforeEach(async () => {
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
            'getAdjacentTiles',
        ]);

        statisticsServiceSpy = jasmine.createSpyObj('StatisticsService', ['getStats', 'getPlayerStats']);
        statisticsServiceSpy.stats = mockGlobalStats;
        statisticsServiceSpy.playerStats = mockPlayerStats;

        TestBed.overrideComponent(StatisticsPageComponent, {
            add: { imports: [MockChatBoxComponent, MockHomeButtonComponent] },
            remove: { imports: [ChatBoxComponent, HomeButtonComponent] },
        });

        await TestBed.configureTestingModule({
            imports: [StatisticsPageComponent],
            providers: [
                { provide: InGameService, useValue: inGameServiceSpy },
                { provide: StatisticsService, useValue: statisticsServiceSpy },
                { provide: ActivatedRoute, useValue: { snapshot: { queryParams: {} }, params: of({}) } },
            ],
        }).compileComponents();
        fixture = TestBed.createComponent(StatisticsPageComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
