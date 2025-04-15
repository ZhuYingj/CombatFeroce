import { Component, inject, Inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { TileTypes } from '@common/enums/tile-type';
import { getCostTile, Tile } from '@common/interfaces/tile';

@Component({
    selector: 'app-tile-info-dialog',
    templateUrl: './tile-info-dialog.component.html',
    styleUrls: ['./tile-info-dialog.component.scss'],
})
export class TileInfoDialogComponent {
    tileCost: number | undefined;
    inGameService: InGameService = inject(InGameService);
    constructor(@Inject(MAT_DIALOG_DATA) public tile: Tile) {
        if (this.inGameService.selfPlayer) this.tileCost = getCostTile(tile, this.inGameService.selfPlayer);
        if (this.tileCost === -1) this.tileCost = undefined;
    }
    get tileType() {
        switch (this.tile.type) {
            case TileTypes.DoorClosed:
                return 'Porte fermée';
            case TileTypes.DoorOpen:
                return 'Porte ouverte';
            case TileTypes.Wall:
                return 'Mur';
            case TileTypes.Water:
                return 'Eau';
            case TileTypes.Ice:
                return 'Glace';
            case TileTypes.Generic:
                return 'Générique';
            case TileTypes.None:
                return '';
            default:
                return '';
        }
    }
}
