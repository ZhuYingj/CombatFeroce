import { ScrollingModule } from '@angular/cdk/scrolling';
import { Component, inject, OnInit } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute } from '@angular/router';
import { DragDropService } from '@app/services/drag-drop-services/drag-drop.service';
import { MapEditService } from '@app/services/map-edit-services/map-edit.service';

import { ObjectToolbarService } from '@app/services/object-toolbar-services/object-toolbar.service';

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
    dragDropService: DragDropService = inject(DragDropService);

    private route = inject(ActivatedRoute);

    ngOnInit() {
        this.route.queryParamMap.subscribe((params) => {
            this.objectToolbarService.mapSize = Number(params.get(GAME_SIZE)) || 0;
            this.objectToolbarService.gameMode = params.get(GAME_MODE) || '';

            this.objectToolbarService.numberOfObjects = this.mapEditService.calculateNumberOfRandomItems(this.objectToolbarService.mapSize);

            if (this.objectToolbarService.isCaptureTheFlagMode()) {
                this.objectToolbarService.generateFlag();
            }
        });

        this.mapEditService.placedRandomObjects$.subscribe(() => {
            this.objectToolbarService.remainingRandomObjects = this.mapEditService.getRemainingRandomObjects();
        });
        this.mapEditService.placedStartPoints$.subscribe(() => {
            this.objectToolbarService.remainingStartPoints = this.mapEditService.getRemainingStartPoints();
        });
    }
}
