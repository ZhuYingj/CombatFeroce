import { AfterViewInit, Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { ActivatedRoute } from '@angular/router';
import { ChatBoxComponent } from '@app/components/chat-box/chat-box.component';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { StatisticsService } from '@app/services/statistics-service/statistics.service';
import { GlobalStats } from '@common/interfaces/global-stats';
import { PlayerStats } from '@common/interfaces/players-stats';

@Component({
    selector: 'app-statistics-page',
    imports: [ChatBoxComponent, MatTableModule, MatSortModule, HomeButtonComponent],
    templateUrl: './statistics-page.component.html',
    styleUrl: './statistics-page.component.scss',
})
export class StatisticsPageComponent implements AfterViewInit, OnInit {
    @ViewChild(MatSort) sort: MatSort;
    private route = inject(ActivatedRoute);
    statisticsService = inject(StatisticsService);
    inGameService = inject(InGameService);

    globalStatsDataSource: MatTableDataSource<GlobalStats>;
    playersDataSource: MatTableDataSource<PlayerStats>;
  
    ngOnInit() {
        if (this.statisticsService) {
            this.globalStatsDataSource = new MatTableDataSource([this.statisticsService.stats]);
            this.playersDataSource = new MatTableDataSource(this.statisticsService.playerStats);
        }
    }
    
    leaveLobby() {
        this.inGameService.clearData();
    }

    ngAfterViewInit() {
        this.playersDataSource.sort = this.sort;
        this.globalStatsDataSource.sort = this.sort;
    }

    getQueryParam(param: string): string {
        return this.route.snapshot.queryParams[param];
    }

    ngOnDestroy(): void {
        this.statisticsService.resetStats();
        this.inGameService.clearData();
      }
}
