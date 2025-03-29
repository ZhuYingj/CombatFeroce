import { Service } from 'typedi';
import { GlobalStats } from '@common/interfaces/global-stats';

@Service()
export class StatisticsService {
    stats: GlobalStats;
    private timerId: NodeJS.Timeout | null = null;
    private gameDuration: number = 0;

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
