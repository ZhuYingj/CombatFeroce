import { Service } from 'typedi';
import { GlobalStats } from '@common/interfaces/global-stats';
import { FormPlayer } from '@common/interfaces/form-player';
import { Tile } from '@common/interfaces/tile';
import { PlayerStats } from '@common/interfaces/players-stats';

@Service()
export class StatisticsService {
    stats: GlobalStats;
    playersStats: PlayerStats[] = [];

    playersList: FormPlayer[] = [];
    private timerId: NodeJS.Timeout | null = null;
    private gameDuration: number = 0;
    private totalTilesVisited: number = 0;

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
        this.totalTilesVisited = 0;
        this.stats = {
            gameDuration: '',
            totalTurns: 0,
            globalPercentageTilesVisited: 0,
            percentageDoorUsed: 0,
            numberOfPlayersWithFlag: 0,
            doorToggleCounter: 0,
        };
        this.playersStats = [];
        this.playersList = [];
    }

    updateTilesVisitedPercentage(totalTiles: number) {
        this.totalTilesVisited++;
        if (totalTiles > 0) {
            this.stats.globalPercentageTilesVisited = Math.round((this.totalTilesVisited / totalTiles) * 100);
            this.playersList.forEach((player) => {
                const tilesVisitedCount = player.stats.tilesVisitedCount ?? 0;
                if (tilesVisitedCount === 0) {
                    player.stats.percentageTilesVisited = 0;
                } else {
                    player.stats.percentageTilesVisited = Math.round((player.stats.tilesVisitedCount / totalTiles) * 100);
                }
            });
        }
        // console.log('Tiles Visited:', this.tilesVisited);
        // console.log('Total Tiles:', totalTiles);
        // console.log('Percentage of Tiles Visited:', this.stats.globalPercentageTilesVisited);
    }

    updatePercentageDoorsUsed(doorCount: number, tile: Tile) {
        if (tile && tile.doorUsed === false) {
            tile.doorUsed = true;
            this.stats.doorToggleCounter++;
            let percentageDoorUsed = (this.stats.doorToggleCounter / doorCount) * 100;
            this.stats.percentageDoorUsed = Math.round(percentageDoorUsed);
        }
    }
    
    updatePlayersList(players: FormPlayer[]): void {
        players.forEach((player) => {
            const existingPlayerIndex = this.playersList.findIndex(p => p.name === player.name);
            if (existingPlayerIndex !== -1) {
            this.playersList[existingPlayerIndex] = player;
            } else {
            this.playersList.push(player);
            }
        });
        // console.log('Updated players list:', this.playersList);
        this.updatePlayerStats();
    }
    
    updatePlayerStats(): void {
        this.playersStats = this.playersList.map((player) => ({
            name: player.name,
            battleCount: player.stats.battleCount ?? 0,
            evadeCount: player.stats.evadeCount ?? 0,
            victoryCount: player.stats.battlesWon ?? 0,
            defeatCount: player.stats.defeatCount ?? 0,
            totalHealthLost: player.stats.totalHealthLost ?? 0,
            totalDamageDealt: player.stats.totalDamageDealt ?? 0,
            totalItemsPicked: player.stats.totalItemsPicked ?? 0,
            percentageTilesVisited: player.stats.percentageTilesVisited ?? 0,
        }));
        console.log('Updated player stats:', this.playersStats);

    }
}
