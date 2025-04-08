import { ScrollingModule } from '@angular/cdk/scrolling';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ActivatedRoute } from '@angular/router';
import { GAME_MODE, GAME_SIZE } from '@app/constants/game-query-constants';
import { DragDropService } from '@app/services/drag-drop-services/drag-drop.service';
import { MapEditService } from '@app/services/map-edit-services/map-edit.service';
import { MapObjectManagerService } from '@app/services/map-object-manager-services/map-object-manager.service';
import { ObjectToolbarService } from '@app/services/object-toolbar-services/object-toolbar.service';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-object-toolbar',
    standalone: true,
    imports: [MatToolbarModule, ScrollingModule, MatTooltipModule],
    templateUrl: './object-toolbar.component.html',
    styleUrls: ['./object-toolbar.component.scss'],
})
export class ObjectToolbarComponent implements OnInit, OnDestroy{
    objectToolbarService: ObjectToolbarService = inject(ObjectToolbarService);
    mapObjectManager: MapObjectManagerService = inject(MapObjectManagerService);

    mapEditService: MapEditService = inject(MapEditService);
    dragDropService: DragDropService = inject(DragDropService);
    private querySubscription: Subscription;
    private placedRandomObjectSubscription: Subscription;
    private placedStartPointSubscription: Subscription;
    private route = inject(ActivatedRoute);

    ngOnInit() {
        this.querySubscription = this.route.queryParamMap.subscribe((params) => {
            this.objectToolbarService.mapSize = Number(params.get(GAME_SIZE)) || 0;
            this.objectToolbarService.gameMode = params.get(GAME_MODE) || '';

            this.objectToolbarService.numberOfObjects = this.mapObjectManager.calculateNumberOfRandomItems(this.objectToolbarService.mapSize);

            if (this.objectToolbarService.isCaptureTheFlagMode()) {
                if (!this.objectToolbarService.items.some((item) => item === this.objectToolbarService.flag)) {
                    this.objectToolbarService.generateFlag();
                }
            } else {
                this.objectToolbarService.items = this.objectToolbarService.items.filter((item) => item !== this.objectToolbarService.flag);
            }
        });

        this.placedRandomObjectSubscription = this.mapObjectManager.placedRandomObjects$.subscribe(() => {
            this.objectToolbarService.remainingRandomObjects = this.mapObjectManager.getRemainingRandomObjects();
        });
        this.placedStartPointSubscription = this.mapObjectManager.placedStartPoints$.subscribe(() => {
            this.objectToolbarService.remainingStartPoints = this.mapObjectManager.getRemainingStartPoints();
        });
    }

    ngOnDestroy () {
        this.querySubscription?.unsubscribe();
        this.placedRandomObjectSubscription?.unsubscribe();
        this.placedStartPointSubscription?.unsubscribe();
    }

}
