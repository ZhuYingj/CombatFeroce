import { AfterViewInit, Component, inject, ViewChild } from '@angular/core';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { ChatBoxComponent } from '@app/components/chat-box/chat-box.component';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { StatisticsService } from '@app/services/statistics-service/statistics.service';

export interface GlobalStats {
  gameDuration: number;
  totalTurns: number;
  globalPercentageTilesVisited: number;
  percentageDoorUsed: number;
  numberOfPlayersWithFlag: number;
}

export interface PlayerStats {
  name: string;
  battleCount: number;
  evadeCount: number;
  victoryCount: number;
  defeatCount: number;
  totalHealthLost: number;
  totalDamageDealt: number;
  totalItemsPicked: number;
  percentageTilesVisited: number;
}

export interface GlobalStats {
  gameDuration: number;
  totalTurns: number;
  globalPercentageTilesVisited: number;
  percentageDoorUsed: number;
  numberOfPlayersWithFlag: number;
}

// TODO: Replace this with actual data from the server
const PLAYER_STATS: PlayerStats[] = [
  {name: 'Vayne', battleCount: 4, evadeCount: 3, victoryCount: 1, defeatCount: 1, totalHealthLost: 1, totalDamageDealt: 1, totalItemsPicked: 1, percentageTilesVisited: 23},
  {name: 'Janna', battleCount: 3, evadeCount: 4, victoryCount: 1, defeatCount: 1, totalHealthLost: 1, totalDamageDealt: 1, totalItemsPicked: 1, percentageTilesVisited: 40},
  {name: 'Kass', battleCount: 2, evadeCount: 2, victoryCount: 1, defeatCount: 1, totalHealthLost: 1, totalDamageDealt: 1, totalItemsPicked: 1, percentageTilesVisited: 78},
]

// TODO: Replace this with actual data from the server
const GLOBAL_STATS: GlobalStats = {
  gameDuration: 34, 
  totalTurns: 43, 
  globalPercentageTilesVisited: 12,
  percentageDoorUsed: 12,
  numberOfPlayersWithFlag: 0,
}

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

@Component({
  selector: 'app-statistics-page',
  imports: [ ChatBoxComponent, MatTableModule, MatSortModule, HomeButtonComponent],
  templateUrl: './statistics-page.component.html',
  styleUrl: './statistics-page.component.scss'
})
export class StatisticsPageComponent implements AfterViewInit {
  statisticsService: StatisticsService = inject(StatisticsService);
  
  @ViewChild(MatSort) sort: MatSort;

  displayedColumns = DISPLAYED_COLUMNS;
  globalDisplayedColumns= GLOBAL_DISPLAYED_COLUMNS;
  globalStats: GlobalStats = GLOBAL_STATS;
  playerStats: PlayerStats[] = PLAYER_STATS;


  playersDataSource = new MatTableDataSource(this.playerStats);
  globalStatsDataSource = new MatTableDataSource([this.globalStats]);

  ngAfterViewInit() {
    this.playersDataSource.sort = this.sort;
  }
}
