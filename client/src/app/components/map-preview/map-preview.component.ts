import { Component, Input } from '@angular/core';
import { MatGridListModule, MatGridTile } from '@angular/material/grid-list';
import { Tile } from '@app/interfaces/tile';
import { TuileComponent } from '../tuile/tuile.component';

@Component({
  selector: 'app-map-preview',
  imports: [MatGridListModule, MatGridTile, TuileComponent],
  templateUrl: './map-preview.component.html',
  styleUrl: './map-preview.component.scss'
})
export class MapPreviewComponent {
  @Input() mapSize: number;
  @Input() tiles: Tile[];
}
