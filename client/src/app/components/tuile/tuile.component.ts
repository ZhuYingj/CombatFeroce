import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatGridListModule } from '@angular/material/grid-list';
import { GameItem } from '@app/interfaces/game-item';
import { Tile } from '@app/interfaces/tile';


@Component({
    selector: 'app-tuile',
    standalone:true,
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
    ObjectDelete = new EventEmitter<GameItem>();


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
            this.ObjectDelete.emit(this.tile.object);
            this.tile.hasObject = false;
            this.tile.object = undefined;
        }
    }
    
}
