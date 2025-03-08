import { Component, Input } from '@angular/core';
import { MatGridListModule, MatGridTile } from '@angular/material/grid-list';
import { MapSize } from '@common/enums/map-size';
import { Tile } from '@common/interfaces/tile';
import { ViewOnlyTileComponent } from '../view-only-tile/view-only-tile.component';

@Component({
    selector: 'app-map-preview',
    imports: [MatGridListModule, MatGridTile, ViewOnlyTileComponent],
    templateUrl: './map-preview.component.html',
    styleUrl: './map-preview.component.scss',
})
export class MapPreviewComponent {
    @Input() mapSize: MapSize;
    @Input() tiles: Tile[];
}
