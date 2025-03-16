import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Tile } from '@common/interfaces/tile';

@Component({
    selector: 'app-tile-info-dialog',
    templateUrl: './tile-info-dialog.component.html',
    styleUrls: ['./tile-info-dialog.component.scss']
})
export class TileInfoDialogComponent {
    constructor(@Inject(MAT_DIALOG_DATA) public tile: Tile) {}
}