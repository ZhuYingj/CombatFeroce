import { DragDropModule } from '@angular/cdk/drag-drop';
import { Component, inject, Input, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatGridListModule } from '@angular/material/grid-list';
import { TileComponent } from '@app/components/tile/tile.component';
import { GameItem } from '@app/interfaces/game-item';
import { DragDropService } from '@app/services/drag-drop-services/drag-drop.service';
import { EditGameService } from '@app/services/edit-game-services/edit-game.service';
import { GameService } from '@app/services/game-services/game.service';
import { MapEditService } from '@app/services/map-edit-services/map-edit.service';
import { Tile } from '@common/interfaces/tile';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-map',
    imports: [MatGridListModule, TileComponent, DragDropModule, FormsModule],
    templateUrl: './map.component.html',
    styleUrl: './map.component.scss',
})
export class MapComponent implements OnInit, OnDestroy {
    @Input() mapSize: number;
    @Input() mapId: string;

    map: Tile[];
    mapEditService: MapEditService = inject(MapEditService);
    gameService: GameService = inject(GameService);
    editGameService: EditGameService = inject(EditGameService);
    dragDropService: DragDropService = inject(DragDropService);

    private loadOrDefaultMapSubscription?: Subscription;

    ngOnInit() {
        this.loadOrDefaultMap();
    }
    loadOrDefaultMap() {
        if (this.mapId) {
            this.loadOrDefaultMapSubscription = this.gameService.getGameById(this.mapId).subscribe((game) => {
                this.mapEditService.loadMap(game.map);
                this.syncMap();
            });
        } else if (this.mapSize) {
            this.mapEditService.generateDefaultMap(this.mapSize);
            this.syncMap();
        }
    }
    syncMap() {
        this.map = this.mapEditService.map;
    }

    handleTileDelete(object: GameItem) {
        this.mapEditService.unMarkAsPlaced(object);
    }
    ngOnDestroy() {
        this.loadOrDefaultMapSubscription?.unsubscribe();
    }
}
