import { Component, Input, Output, EventEmitter } from '@angular/core';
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
    
    tileClicked(){
        this.tileChange.emit(this.tile.id);
    }
    applyTile(){
        
    }
    eraseTile(){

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
