import { NgClass } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { TileInfoDialogComponent } from '@app/components/tile-info-dialog/tile-info-dialog.component';
import { Tile } from '@common/interfaces/tile';

@Component({
    selector: 'app-view-only-tile',
    standalone: true,
    imports: [NgClass],
    templateUrl: './view-only-tile.component.html',
    styleUrl: './view-only-tile.component.scss',
})
export class ViewOnlyTileComponent {
    @Output() rightClick = new EventEmitter<Tile>();
    @Input() tile: Tile;
    private dialog = inject(MatDialog);

    onRightClick(event: MouseEvent) {
        event.preventDefault();
        this.rightClick.emit(this.tile);
    }
    openInfoDialog() {
        this.dialog.open(TileInfoDialogComponent, {
            data: this.tile,
        });
    }
}
