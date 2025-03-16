import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Tile } from '@common/interfaces/tile';
import { getCostTile } from '@common/interfaces/tile';

@Component({
    selector: 'app-tile-info-dialog',
    templateUrl: './tile-info-dialog.component.html',
    styleUrls: ['./tile-info-dialog.component.scss']
})
export class TileInfoDialogComponent {
    tileCost: number;
    constructor(@Inject(MAT_DIALOG_DATA) public tile: Tile) {
      this.tileCost = getCostTile(tile);
    }
}