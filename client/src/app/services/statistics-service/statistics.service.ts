import { Injectable } from '@angular/core';
import { DISPLAYED_COLUMNS, GLOBAL_DISPLAYED_COLUMNS } from '@app/constants/statistics-constants';
import { FormPlayer } from '@common/interfaces/form-player';
import { GlobalStats } from '@common/interfaces/global-stats';
import { PlayerStats } from '@common/interfaces/players-stats';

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
