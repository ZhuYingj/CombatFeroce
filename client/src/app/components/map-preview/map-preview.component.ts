import { Component, Input } from '@angular/core';
import { MatGridListModule, MatGridTile } from '@angular/material/grid-list';
import { TuileComponent } from '@app/components/tuile/tuile.component';
import { Tile } from '@app/interfaces/tile';

@Component({
    selector: 'app-map-preview',
    imports: [MatGridListModule, MatGridTile, TuileComponent],
    templateUrl: './map-preview.component.html',
    styleUrl: './map-preview.component.scss',
})
export class MapPreviewComponent {
    @Input() mapSize: number;
    @Input() tiles: Tile[];
}
