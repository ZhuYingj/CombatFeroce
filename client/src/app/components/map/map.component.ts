import { DragDropModule } from '@angular/cdk/drag-drop';
import { Component, Input, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatGridListModule } from '@angular/material/grid-list';
import { Tile, TileTypes } from '@app/interfaces/tile';
import { TuileComponent } from '../tuile/tuile.component';


@Component({
    selector: 'app-map',
    imports: [MatGridListModule, TuileComponent, DragDropModule, FormsModule],
    templateUrl: './map.component.html',
    styleUrl: './map.component.scss',
})
export class MapComponent implements OnInit {
    // onDrop($event: CdkDragDrop<{ id: string; value: string; type: string }[], unknown, unknown>) {
    //     throw new Error('Method not implemented.');
    // }
    @Input()
    mapSize: number;

    map: Tile[] = [];
    isMouseDown: boolean;
    currentButtonDown: number;
    currentSelectedType: TileTypes;


    constructor() {}
    ngOnInit() {
        this.generateDefaultMap();
    }

    private generateDefaultMap() {
        for (let row = 0; row < this.mapSize; row++) {
            for (let col = 0; col < this.mapSize; col++) {
                const tile: Tile = {
                    id: `${row};${col}`,
                    type: TileTypes.GENERIC,
                    position: { x: row, y: col },
                    hasObject: false,
                    image: 'assets/tuile-base.png',
                };
                this.map.push(tile);
            }
        }
    }

    onMouseDown($event: number){
        if($event === 0 || $event === 2){
            this.currentButtonDown = $event;
            this.isMouseDown = true;
        }
    }

    private deleteTile(tileToDelete: Tile){
        tileToDelete.type = TileTypes.GENERIC;
        tileToDelete.image = 'assets/tuile-base.png';
    }

    onSelectedComponentChange(selectedComponent: TileTypes) {
        this.currentSelectedType = selectedComponent;
    }

    changeTile($event: string) {
        console.log(this.currentButtonDown);
        console.log(this.isMouseDown);
        if (this.isMouseDown) {
            const tileToChange = this.map.find((tile) => tile.id === $event);
            if (tileToChange) {
                if(this.currentButtonDown === 0){
                    this.changeTileAttributes(tileToChange);
                }
                else if (this.currentButtonDown === 2){
                    this.deleteTile(tileToChange);
                }
            }
            
        }
    }

    private changeTileAttributes(tileToChange: Tile) {
        const needsDoorClosed = this.currentSelectedType === TileTypes.DOOROPEN &&
            tileToChange.type === TileTypes.DOOROPEN;
        const needsDoorOpen = this.currentSelectedType === TileTypes.DOORCLOSED &&
            tileToChange.type === TileTypes.DOORCLOSED;
        if (needsDoorClosed)
            tileToChange.type = TileTypes.DOORCLOSED;
        else if (needsDoorOpen)
            tileToChange.type = TileTypes.DOOROPEN;
        else
            tileToChange.type = this.currentSelectedType;
        switch (tileToChange.type) {
            case TileTypes.GENERIC:
                tileToChange.image = 'assets/tuile-base.png';
                break;
            case TileTypes.WATER:
                tileToChange.image = 'assets/water.png';
                break;
            case TileTypes.DOOROPEN:
                // Change to opened door image
                tileToChange.image = 'assets/door.png';
                console.log("door opened");
                break;
            case TileTypes.DOORCLOSED:
                tileToChange.image = 'assets/door.png';
                console.log("door closed");
                break;
            case TileTypes.ICE:
                tileToChange.image = 'assets/ice.png';
                break;
            case TileTypes.WALL:
                tileToChange.image = 'assets/wall.png';
                break;
            default:
                break;
        }
    }


    getNumberOfDoors(): number {
        return this.map.filter((tile) => tile.type === TileTypes.DOOROPEN || tile.type === TileTypes.DOORCLOSED).length;
    }

    getNumberOfTiles(): number {
        return this.map.filter((tile) => tile.type === TileTypes.GENERIC).length;
    }
}
