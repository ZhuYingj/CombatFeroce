import { Injectable } from '@angular/core';
import { FormPlayer } from '@common/interfaces/form-player';
import { GlobalStats } from '@common/interfaces/global-stats';
import { PlayerStats } from '@common/interfaces/players-stats';

const DISPLAYED_COLUMNS: string[] = [
    'name',
    'battleCount',
    'evadeCount',
    'victoryCount',
    'defeatCount',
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
    // private inGameService = inject(InGameService);
    displayedColumns = DISPLAYED_COLUMNS;
    globalDisplayedColumns = GLOBAL_DISPLAYED_COLUMNS;

    playerStats: PlayerStats[];
    stats: GlobalStats;

    players: FormPlayer[] = [];

    constructor() {
        this.resetStats();
        //   this.playerStats = this.inGameService.lobby?.players.map((player) => ({
        //     name: player.name,
        //     battleCount: player.stats.battleCount ?? 0,
        //     evadeCount: 0,
        //     victoryCount: player.stats.battlesWon ?? 0,
        //     defeatCount: 0,
        //     totalHealthLost: 0,
        //     totalDamageDealt: 0,
        //     totalItemsPicked: 0,
        //     percentageTilesVisited: 0,
        // })) ?? [];
    }

    updatePlayersList(players: FormPlayer[]): void {
        this.players = players;
        this.playerStats = players.map((player) => ({
            name: player.name,
            battleCount: player.stats.battleCount ?? 0,
            evadeCount: 0,
            victoryCount: player.stats.battlesWon ?? 0,
            defeatCount: 0,
            totalHealthLost: 0,
            totalDamageDealt: 0,
            totalItemsPicked: 0,
            percentageTilesVisited: 0,
        }));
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

    //   const doorInMapCounter = this.inGameService.lobby.game.map.filter(
    //     (tile) => tile.type === TileTypes.DoorClosed || tile.type === TileTypes.DoorOpen,
    // ).length;
    // console.log('doorcounter', doorInMapCounter);

    // let percentageDoorUsed = (this.statisticsService.doorToggleCounter / doorInMapCounter) * 100;
    // percentageDoorUsed = Math.round(percentageDoorUsed * 100) / 100;

    // this.socketClientService.on('endGameResults', (players : FormPlayer[]) => {
    //     this.playerStats = players.map(player => ({
    //       name: player.name,
    //       battleCount: player.stats.speed,
    //       evadeCount: 0,
    //       victoryCount: 0,
    //       defeatCount: 0,
    //       totalHealthLost: 0,
    //       totalDamageDealt: 0,
    //       totalItemsPicked: 0,
    //       percentageTilesVisited: 0,
    //     }));
    //     console.log(this.playerStats);
    //     this.playersDataSource = new MatTableDataSource(this.playerStats);
    //     this.playersDataSource.sort = this.sort;
    //   });

    // const lobbyCode = this.getQueryParam('lobbyCode');
    // console.log('Lobby Code:', lobbyCode);
    // if (lobbyCode) {
    //     this.lobbyService.getLobbyByCode(lobbyCode).subscribe((lobby) => {
    //         console.log('Lobby:', lobby);
    //         this.playerStats = lobby.players.map((player) => ({
    //             name: player.name,
    //             battleCount: player.stats.speed,
    //             evadeCount: 0,
    //             victoryCount: 0,
    //             defeatCount: 0,
    //             totalHealthLost: 0,
    //             totalDamageDealt: 0,
    //             totalItemsPicked: 0,
    //             percentageTilesVisited: 0,
    //         }));
    //         console.log(this.playerStats);
    //         this.playersDataSource = new MatTableDataSource(this.playerStats);
    //         this.playersDataSource.sort = this.sort;
    //     });
    // }
    // console.log('je suis la');
    // console.log(this.inGameService.lobby?.players);
}
