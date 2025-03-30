import { Service } from 'typedi';
import { GlobalStats } from '@common/interfaces/global-stats';
// import { FormPlayer } from '@common/interfaces/form-player';

@Service()
export class StatisticsService {
    stats: GlobalStats;
    // players: FormPlayer[] = [];
    private timerId: NodeJS.Timeout | null = null;
    private gameDuration: number = 0;
    private tilesVisited: number = 0;

    constructor() {
        this.resetStats();
    }

    startTimer(): void {
        if (this.timerId) {
            return;
        }

        this.timerId = setInterval(() => {
            this.gameDuration++;
        }, 1000); 
    }

    stopTimer(): void {
        if (this.timerId) {
            clearInterval(this.timerId);
            this.timerId = null;
            this.stats.gameDuration = this.formatGameDuration(this.gameDuration);
        }
    }

    formatGameDuration(seconds: number): string {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    incrementTurns() {
        this.stats.totalTurns++;
    }

    resetStats() {
        this.gameDuration = 0;
        this.tilesVisited = 0;
        this.stats = {
            gameDuration: '',
            totalTurns: 0,
            globalPercentageTilesVisited: 0,
            percentageDoorUsed: 0,
            numberOfPlayersWithFlag: 0,
            doorToggleCounter: 0,
        };
    }

    updateTilesVisitedPercentage(totalTiles: number) {
        this.tilesVisited++;
        if (totalTiles > 0) {
            this.stats.globalPercentageTilesVisited = Math.round((this.tilesVisited / totalTiles) * 100);
        }
        // console.log('Tiles Visited:', this.tilesVisited);
        // console.log('Total Tiles:', totalTiles);
        // console.log('Percentage of Tiles Visited:', this.stats.globalPercentageTilesVisited);
    }
}
