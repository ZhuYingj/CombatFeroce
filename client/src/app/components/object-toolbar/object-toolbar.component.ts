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

    objectToolbarService: ObjectToolbarService = inject(ObjectToolbarService);
    mapEditService: MapEditService = inject(MapEditService);
    constructor(private route: ActivatedRoute) {}
    ngOnInit() {
        this.route.queryParamMap.subscribe((params) => {
           
            this.objectToolbarService.mapSize = Number(params.get('gamesize')) || 0;
            this.objectToolbarService.gameMode = params.get('gamemode') || '';

            this.objectToolbarService.numberOfObjects = this.objectToolbarService.calculateNumberOfItems(this.objectToolbarService.mapSize);
          
            console.log('Number of Objects: ', this.objectToolbarService.numberOfObjects);
            console.log('Items: ', this.objectToolbarService.items);

            if (this.objectToolbarService.isCaptureTheFlagMode()) {
                this.objectToolbarService.generateFlag();
            }
        });

        this.objectToolbarService.mapEditService.placedRandomObjects$.subscribe(count => {
            this.objectToolbarService.remainingRandomObjects = this.mapEditService.getRemainingRandomObjects();
            console.log("Remaining Random Objects:", this.objectToolbarService.remainingRandomObjects);
        });
        this.mapEditService.placedStartPoints$.subscribe(count => {
            this.objectToolbarService.remainingStartPoints= this.mapEditService.getRemainingStartPoints();
            console.log("Remaining startpoints:", this.objectToolbarService.remainingStartPoints);
        });

    }
    
}

