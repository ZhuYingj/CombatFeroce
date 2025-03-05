import { ScrollingModule } from '@angular/cdk/scrolling';
import { Component, inject, OnInit } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute } from '@angular/router';
import { MapEditService } from '@app/services/map-edit-services/map-edit.service';

import { ObjectToolbarService } from '@app/services/object-toolbar-services/object-toolbar.service';
import { Subscription } from 'rxjs';

const GAME_SIZE = 'gamesize';
const GAME_MODE = 'gameMode';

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
    private route = inject(ActivatedRoute);
    private queryParamMapSubscription: Subscription;
    private placedRandomObjectSubscription: Subscription;
    private placedStartPointSubscription: Subscription;

    ngOnInit() {
        this.queryParamMapSubscription = this.route.queryParamMap.subscribe((params) => {
            this.objectToolbarService.mapSize = Number(params.get(GAME_SIZE)) || 0;
            this.objectToolbarService.gameMode = params.get(GAME_MODE) || '';

            this.objectToolbarService.numberOfObjects = this.mapEditService.calculateNumberOfRandomItems(this.objectToolbarService.mapSize);

            if (this.objectToolbarService.isCaptureTheFlagMode()) {
                this.objectToolbarService.generateFlag();
            }
        });

        this.placedRandomObjectSubscription = this.mapEditService.placedRandomObjects$.subscribe(() => {
            this.objectToolbarService.remainingRandomObjects = this.mapEditService.getRemainingRandomObjects();
        });
        this.placedStartPointSubscription = this.mapEditService.placedStartPoints$.subscribe(() => {
            this.objectToolbarService.remainingStartPoints = this.mapEditService.getRemainingStartPoints();
        });
    }

    ngOnDestroy() {
        this.queryParamMapSubscription.unsubscribe();
        this.placedRandomObjectSubscription.unsubscribe();
        this.placedStartPointSubscription.unsubscribe();
    }
}
