import { Injectable } from '@angular/core';
import { FormPlayer } from '@common/interfaces/form-player';
import { GlobalStats } from '@common/interfaces/global-stats';
import { PlayerStats } from '@common/interfaces/players-stats';

const DISPLAYED_COLUMNS: string[] = [
    'name',
    'battleCount',
    'victoryCount',
    'defeatCount',
    'evadeCount',
    'totalHealthLost',
    'totalDamageDealt',
    'totalItemsPicked',
    'percentageTilesVisited',
];

const GLOBAL_DISPLAYED_COLUMNS: string[] = [
    'gameDuration',
    'totalTurns',
    'globalPercentageTilesVisited',
    'percentageDoorUsed',
    'numberOfPlayersWithFlag',
];

@Injectable({
    providedIn: 'root',
})
export class StatisticsService {
    displayedColumns = DISPLAYED_COLUMNS;
    globalDisplayedColumns = GLOBAL_DISPLAYED_COLUMNS;

    playerStats: PlayerStats[];
    stats: GlobalStats;

    players: FormPlayer[] = [];

    constructor() {
        this.resetStats();
    }

    resetStats() {
        this.stats = {
            gameDuration: '',
            totalTurns: 0,
            globalPercentageTilesVisited: 0,
            percentageDoorUsed: 0,
            numberOfPlayersWithFlag: 0,
            doorToggleCounter: 0,
        };
    }

}
