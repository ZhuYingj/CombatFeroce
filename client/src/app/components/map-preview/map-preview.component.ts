import { Component, Input, OnInit } from '@angular/core';
import { MatGridListModule, MatGridTile } from '@angular/material/grid-list';

@Component({
  selector: 'app-map-preview',
  imports: [MatGridListModule, MatGridTile],
  templateUrl: './map-preview.component.html',
  styleUrl: './map-preview.component.scss'
})
export class MapPreviewComponent implements OnInit {
  @Input() mapSize: number;
  @Input() tiles: number[] = [];

  ngOnInit(): void {
    // TODO : changer pour la vraie map
    this.tiles = Array.from({ length: Math.pow(this.mapSize, 2) }, (_, i) => i);
  }
}
