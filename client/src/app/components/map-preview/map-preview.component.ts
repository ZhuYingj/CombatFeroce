import { Component, Input } from '@angular/core';
import { MatGridListModule, MatGridTile } from '@angular/material/grid-list';
import { ViewOnlyTileComponent } from '@app/components/view-only-tile/view-only-tile.component';
import { MapSize } from '@common/enums/map-size';
import { Tile } from '@common/interfaces/tile';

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
