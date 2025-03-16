import { Component, inject, Input } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Tile } from '@common/interfaces/tile';
import { TileInfoDialogComponent } from '../tile-info-dialog/tile-info-dialog.component';

@Component({
    selector: 'app-view-only-tile',
    standalone: true,
    imports: [],
    templateUrl: './view-only-tile.component.html',
    styleUrl: './view-only-tile.component.scss',
})
export class ViewOnlyTileComponent {
    @Input() tile: Tile;

    readonly dialog = inject(MatDialog);

    onRightClick(event: MouseEvent) {
        event.preventDefault();
        if (event.button === 2){
            this.dialog.open(TileInfoDialogComponent, {
                data: this.tile,
            });
        }
    }

}
