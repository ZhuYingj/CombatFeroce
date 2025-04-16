import { PERCENTAGE_MULTIPLIER, SECONDS_IN_A_MINUTE, TIMER_INTERVAL } from '@app/constants/timer';
import { FormPlayer } from '@common/interfaces/form-player';
import { LobbyStats } from '@common/interfaces/lobby-stats';
import { Tile } from '@common/interfaces/tile';
import { Service } from 'typedi';

@Service()
export class StatisticsService {
    lobbiesStats: Map<string, LobbyStats> = new Map();

    initializeLobbyStats(lobbyCode: string): void {
        this.lobbiesStats.set(lobbyCode, {
            globalStats: {
                gameDuration: '',
                totalTurns: 0,
                globalPercentageTilesVisited: 0,
                percentageDoorUsed: 0,
                numberOfPlayersWithFlag: 0,
                doorToggleCounter: 0,
            },
            playersStats: [],
            timer: null,
            gameDuration: 0,
            totalTilesVisited: 0,
            playersList: [],
        });
    }

    startTimer(lobbyCode: string): void {
        const lobby = this.lobbiesStats.get(lobbyCode);
        if (!lobby || lobby.timer) {
            return;
        }

        if (lobby) {
            lobby.timer = setInterval(() => {
                lobby.gameDuration++;
            }, TIMER_INTERVAL);
        }
    }

    stopTimer(lobbyCode: string): void {
        const lobby = this.lobbiesStats.get(lobbyCode);
        if (!lobby || !lobby.timer) {
            return;
        }

        if (this.lobbiesStats.get(lobbyCode).timer) {
            clearInterval(this.lobbiesStats.get(lobbyCode).timer);
            this.lobbiesStats.get(lobbyCode).timer = null;
            this.lobbiesStats.get(lobbyCode).globalStats.gameDuration = this.formatGameDuration(this.lobbiesStats.get(lobbyCode).gameDuration);
        }
    }

    formatGameDuration(seconds: number): string {
        const minutes = Math.floor(seconds / SECONDS_IN_A_MINUTE);
        const remainingSeconds = seconds % SECONDS_IN_A_MINUTE;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    incrementTurns(lobbyCode: string): void {
        this.lobbiesStats.get(lobbyCode).globalStats.totalTurns++;
    }

    updateNumberOfPlayersWithFlag(lobbyCode: string, playerName: string): void {
        const lobby = this.lobbiesStats.get(lobbyCode);
        if (!lobby) {
            return;
        }

        const playerWithFlag = lobby.playersList.find((player) => player.name === playerName);
        if (playerWithFlag) {
            lobby.globalStats.numberOfPlayersWithFlag++;
        }
    }

    updateTilesVisitedPercentage(lobbyCode: string, totalTiles: number) {
        this.lobbiesStats.get(lobbyCode).totalTilesVisited++;
        if (totalTiles > 0) {
            this.lobbiesStats.get(lobbyCode).globalStats.globalPercentageTilesVisited = Math.round(
                (this.lobbiesStats.get(lobbyCode).totalTilesVisited / totalTiles) * PERCENTAGE_MULTIPLIER,
            );
            this.lobbiesStats.get(lobbyCode).playersList.forEach((player) => {
                const tilesVisitedCount = player.stats.tilesVisitedCount ?? 0;
                if (tilesVisitedCount === 0) {
                    player.stats.percentageTilesVisited = 0;
                } else {
                    player.stats.percentageTilesVisited = Math.round((player.stats.tilesVisitedCount / totalTiles) * PERCENTAGE_MULTIPLIER);
                }
            });
        }
    }

    updatePercentageDoorsUsed(lobbyCode: string, doorCount: number, tile: Tile) {
        if (tile && tile.doorUsed === false) {
            tile.doorUsed = true;
            this.lobbiesStats.get(lobbyCode).globalStats.doorToggleCounter++;
            const percentageDoorUsed = (this.lobbiesStats.get(lobbyCode).globalStats.doorToggleCounter / doorCount) * PERCENTAGE_MULTIPLIER;
            this.lobbiesStats.get(lobbyCode).globalStats.percentageDoorUsed = Math.round(percentageDoorUsed);
        }
    }

    updatePlayersList(lobbyCode: string, players: FormPlayer[]): void {
        players.forEach((player) => {
            const existingPlayerIndex = this.lobbiesStats.get(lobbyCode).playersList.findIndex((p) => p.name === player.name);
            if (existingPlayerIndex !== -1) {
                this.lobbiesStats.get(lobbyCode).playersList[existingPlayerIndex] = player;
            } else {
                this.lobbiesStats.get(lobbyCode).playersList.push(player);
            }
        });
        this.updatePlayerStats(lobbyCode);
    }

    updatePlayerStats(lobbyCode: string): void {
        this.lobbiesStats.get(lobbyCode).playersStats = this.lobbiesStats.get(lobbyCode).playersList.map((player) => ({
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
    }
}
