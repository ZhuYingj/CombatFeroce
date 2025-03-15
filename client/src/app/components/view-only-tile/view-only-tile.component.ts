import { Component, Input } from '@angular/core';
import { Tile } from '@common/interfaces/tile';

@Component({
    selector: 'app-view-only-tile',
    standalone: true,
    imports: [],
    templateUrl: './view-only-tile.component.html',
    styleUrl: './view-only-tile.component.scss',
})
export class ViewOnlyTileComponent {
    @Input() tile: Tile;
}
