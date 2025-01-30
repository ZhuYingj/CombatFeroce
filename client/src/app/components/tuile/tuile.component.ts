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
    mouseDown = new EventEmitter<void>();

    @Output()
    mouseUp = new EventEmitter<void>(); 

    

    

    eraseTile($event: MouseEvent) {
        $event.preventDefault();
        this.tileDelete.emit(this.tile.id);
    }
    checkMouseButton($event: MouseEvent) {
        console.log($event.button);
        if ($event.button === 0) { //left click
            //this.tileChange.emit(this.tile.id);
            this.mouseDown.emit();
        }
        else if ($event.button === 2) { //right click
            this.eraseTile($event);
            this.mouseDown.emit();
        }
    }




    // @Input() id: string;
    // @Input() value: string;
    // @Input() type: string;
    // @Output() typeChange = new EventEmitter<{ id: string; newType: string }>();

    // imagePath: string = 'assets/tuile-base.png';

    // applyElement() {
    //     console.log(this.type);
    //     let newType = this.type;
    //     switch (this.type) {
    //         case 'tile':
    //             this.applyTile();
    //             break;
    //         case 'door':
    //             this.applyDoor();
    //             newType = 'door';
    //             break;
    //         case 'wall':
    //             this.applyWall();
    //             newType = 'wall';
    //             break;
    //         case 'water':
    //             this.applyWater();
    //             newType = 'water';
    //             break;
    //         case 'ice':
    //             this.applyIce();
    //             newType = 'ice';
    //             break;
    //         default:
    //             //this.eraseTile();
    //             newType = 'tile';
    //             break;
    //     }
    //     console.log('emitted : ', newType);
    //     this.typeChange.emit({ id: this.id, newType });
    // }

    // applyTile() {
    //     console.log(this.id);
    //     // changer image selon
    //     this.imagePath = 'assets/tuile-base.png';
    // }

    // applyDoor() {
    //     this.imagePath = 'assets/door.png';
    // }

    // applyWall() {
    //     this.imagePath = 'assets/wall.png';
    // }

    // applyWater() {
    //     this.imagePath = 'assets/water.png';
    // }

    // applyIce() {
    //     this.imagePath = 'assets/ice.png';
    // }

    // eraseTile($event:MouseEvent) {
    //     // trouver image blanche pour case vide
    //     $event.preventDefault();
    //     this.imagePath = 'assets/tuile-base.png';
    // }
}
