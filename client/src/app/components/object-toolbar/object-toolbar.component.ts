import { ScrollingModule } from '@angular/cdk/scrolling';
import { Component, inject, OnInit } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute } from '@angular/router';
import { MapEditService } from '@app/services/map-edit.service';

import { ObjectToolbarService } from '@app/services/object-toolbar.service';

@Component({
    selector: 'app-object-toolbar',
    standalone: true,
    imports: [MatToolbarModule, ScrollingModule],
    templateUrl: './object-toolbar.component.html',
    styleUrls: ['./object-toolbar.component.scss'],
})
export class ObjectToolbarComponent implements OnInit {
    readonly GAME_MODE='gameMode';
    readonly GAME_SIZE='gamesize';
    objectToolbarService: ObjectToolbarService = inject(ObjectToolbarService);
    mapEditService: MapEditService = inject(MapEditService);
    constructor(private route: ActivatedRoute) {}
    
    ngOnInit() {

    
        this.route.queryParamMap.subscribe((params) => {
           
            this.objectToolbarService.mapSize = Number(params.get(this.GAME_SIZE)) || 0; 
            this.objectToolbarService.gameMode = params.get(this.GAME_MODE) || '';

            this.objectToolbarService.numberOfObjects = this.mapEditService.calculateNumberOfRandomItems(this.objectToolbarService.mapSize);
        

            if (this.objectToolbarService.isCaptureTheFlagMode()) {
                this.objectToolbarService.generateFlag();
            }
        });

        
        this.mapEditService.placedRandomObjects$.subscribe(count => {
            this.objectToolbarService.remainingRandomObjects = this.mapEditService.getRemainingRandomObjects();
        });
        this.mapEditService.placedStartPoints$.subscribe(count => {
            this.objectToolbarService.remainingStartPoints= this.mapEditService.getRemainingStartPoints();
        });

    }
    
}

