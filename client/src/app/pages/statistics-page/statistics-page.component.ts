import { AfterViewInit, Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { ChatBoxComponent } from '@app/components/chat-box/chat-box.component';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { StatisticsService } from '@app/services/statistics-service/statistics.service';
import { GlobalStats } from '@common/interfaces/global-stats';
import { PlayerStats } from '@common/interfaces/players-stats';
import { Router } from '@angular/router';

@Component({
    selector: 'app-statistics-page',
    imports: [ChatBoxComponent, MatTableModule, MatSortModule, HomeButtonComponent],
    templateUrl: './statistics-page.component.html',
    styleUrl: './statistics-page.component.scss',
})
export class StatisticsPageComponent implements AfterViewInit, OnInit {
    @ViewChild(MatSort) sort: MatSort;
    statisticsService = inject(StatisticsService);
    route = inject(Router);

    globalStatsDataSource: MatTableDataSource<GlobalStats>;
    playersDataSource: MatTableDataSource<PlayerStats>;
  
    ngOnInit() {
        if (this.statisticsService) {
            this.globalStatsDataSource = new MatTableDataSource([this.statisticsService.stats]);
            this.playersDataSource = new MatTableDataSource(this.statisticsService.playerStats);
        }
    }
    
    leaveLobby() {
        this.route.navigate(['/home']);
    }
    
    ngAfterViewInit() {
        this.playersDataSource.sort = this.sort;
        this.globalStatsDataSource.sort = this.sort;
    }

}
