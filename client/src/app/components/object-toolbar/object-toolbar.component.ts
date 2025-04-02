import { ScrollingModule } from '@angular/cdk/scrolling';
import { Component, inject, OnInit } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ActivatedRoute } from '@angular/router';
import { DragDropService } from '@app/services/drag-drop-services/drag-drop.service';
import { MapEditService } from '@app/services/map-edit-services/map-edit.service';
import { MapObjectManagerService } from '@app/services/map-object-manager-services/map-object-manager.service';
import { ObjectToolbarService } from '@app/services/object-toolbar-services/object-toolbar.service';

const GAME_SIZE = 'gamesize';
const GAME_MODE = 'gamemode';

@Component({
    selector: 'app-object-toolbar',
    standalone: true,
    imports: [MatToolbarModule, ScrollingModule, MatTooltipModule],
    templateUrl: './object-toolbar.component.html',
    styleUrls: ['./object-toolbar.component.scss'],
})
export class ObjectToolbarComponent implements OnInit {
    objectToolbarService: ObjectToolbarService = inject(ObjectToolbarService);
    mapObjectManager: MapObjectManagerService = inject(MapObjectManagerService);

    mapEditService: MapEditService = inject(MapEditService);
    dragDropService: DragDropService = inject(DragDropService);

    private route = inject(ActivatedRoute);

    ngOnInit() {
        this.route.queryParamMap.subscribe((params) => {
            this.objectToolbarService.mapSize = Number(params.get(GAME_SIZE)) || 0;
            this.objectToolbarService.gameMode = params.get(GAME_MODE) || '';
            console.log(this.objectToolbarService.gameMode);

            this.objectToolbarService.numberOfObjects = this.mapObjectManager.calculateNumberOfRandomItems(this.objectToolbarService.mapSize);

            if (this.objectToolbarService.isCaptureTheFlagMode()) {
                if (!this.objectToolbarService.items.some((item) => item === this.objectToolbarService.flag)) {
                    this.objectToolbarService.generateFlag();
                }
            } else {
                this.objectToolbarService.items = this.objectToolbarService.items.filter((item) => item !== this.objectToolbarService.flag);
            }
        });

        this.mapObjectManager.placedRandomObjects$.subscribe(() => {
            this.objectToolbarService.remainingRandomObjects = this.mapObjectManager.getRemainingRandomObjects();
        });
        this.mapObjectManager.placedStartPoints$.subscribe(() => {
            this.objectToolbarService.remainingStartPoints = this.mapObjectManager.getRemainingStartPoints();
        });
    }

}
