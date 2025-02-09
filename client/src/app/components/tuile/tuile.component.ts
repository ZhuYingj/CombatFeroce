import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatGridListModule } from '@angular/material/grid-list';
import { Tile } from '@app/interfaces/tile';


@Component({
    selector: 'app-tuile',
    imports: [MatGridListModule],
    templateUrl: './tuile.component.html',
    styleUrl: './tuile.component.scss',
})
export class TuileComponent {
    @Input()
    tile: Tile;

    @Output()
    tileChange = new EventEmitter<string>();

    @Output()
    tileDelete = new EventEmitter<string>();

    @Output()
    mouseDown = new EventEmitter<number>();

    @Output()
    mouseUp = new EventEmitter<void>();

    @Output()
    mouseLeave = new EventEmitter<void>();

    onMouseDown($event:MouseEvent){
        this.mouseDown.emit($event.button); 
        this.tileChange.emit(this.tile.id);
    }
    removeObject($event:MouseEvent){
        $event.preventDefault();
        if (this.tile.hasObject && this.tile.object && $event.button === 2){
            this.tile.hasObject = false;
            this.tile.object = undefined;
        }
    }
    
}
