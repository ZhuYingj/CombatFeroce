import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { MatGridListModule } from '@angular/material/grid-list';
import { GameItem } from '@app/interfaces/game-item';
import { DragDropService } from '@app/services/drag-drop-services/drag-drop.service';
import { ObjectToolbarService } from '@app/services/object-toolbar-services/object-toolbar.service';
import { Tile } from '@common/interfaces/tile';

@Component({
    selector: 'app-tile',
    standalone: true,
    imports: [MatGridListModule],
    templateUrl: './tile.component.html',
    styleUrl: './tile.component.scss',
})
export class TileComponent {
    @Input() tile: Tile;
    @Output() tileChange = new EventEmitter<string>();
    @Output() objectDelete = new EventEmitter<GameItem>();
    @Output() mouseDown = new EventEmitter<number>();
    @Output() mouseUp = new EventEmitter<void>();
    @Output() mouseLeave = new EventEmitter<void>();

    objectToolbarService: ObjectToolbarService = inject(ObjectToolbarService);
    dragDropService: DragDropService = inject(DragDropService);

    onMouseDown($event: MouseEvent) {
        this.mouseDown.emit($event.button);
        this.tileChange.emit(this.tile.id);
    }
    removeObject($event: MouseEvent) {
        $event.preventDefault();
        if (this.tile.hasObject && this.tile.object && $event.button === 2) {
            this.objectDelete.emit(this.tile.object);
            this.tile.hasObject = false;
            this.tile.object = undefined;
        }
    }
}
