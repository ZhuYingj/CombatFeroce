import { Component, Input } from '@angular/core';
import { MatGridListModule, MatGridTile } from '@angular/material/grid-list';
import { TileComponent } from '@app/components/tile/tile.component';
import { MapSize } from '@common/enums/map-size';
import { Tile } from '@common/interfaces/tile';

@Component({
    selector: 'app-map-preview',
    imports: [MatGridListModule, MatGridTile, TileComponent],
    templateUrl: './map-preview.component.html',
    styleUrl: './map-preview.component.scss',
})
export class MapPreviewComponent {
    @Input() mapSize: MapSize;
    @Input() tiles: Tile[];
}
