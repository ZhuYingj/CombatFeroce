import { Component, Input, OnInit } from '@angular/core';
import { MatGridListModule } from '@angular/material/grid-list';
import { TuileComponent } from '../tuile/tuile.component';
import { FormsModule } from '@angular/forms';
import { DragDropModule, CdkDragDrop } from '@angular/cdk/drag-drop';

@Component({
    selector: 'app-map',
    imports: [MatGridListModule, TuileComponent, DragDropModule, FormsModule],
    templateUrl: './map.component.html',
    styleUrl: './map.component.scss',
})
export class MapComponent implements OnInit {
    onDrop($event: CdkDragDrop<{ id: string; value: string; type: string }[], unknown, unknown>) {
        throw new Error('Method not implemented.');
    }
    @Input()
    mapSize: number;

    num: number = 1;
    map: { id: string; value: string; type: string }[] = [];

    parentType: string;

    constructor() {}
    ngOnInit() {
        this.generateNewMap();
    }

    generateNewMap() {
        for (let row = 0; row < this.mapSize; row++) {
            for (let col = 0; col < this.mapSize; col++) {
                this.map.push({
                    id: `${row};${col}`,
                    value: `${this.num}`,
                    type: 'tile',
                });
                this.num++;
            }
        }
        
    }

    onSelectedComponentChange(selectedComponent: string) {
        this.parentType = selectedComponent;
        console.log('Parent Type:', this.parentType);
    }

    onTypeChange(event: { id: string; newType: string }) {
        const tile = this.map.find((t) => t.id === event.id);
        if (tile) {
            tile.type = event.newType;
        }
    }

    getNumberOfDoors() {
        console.log(this.map.filter((tile) => tile.type === 'door').length);
        return this.map.filter((tile) => tile.value === 'door').length;
    }

    getNumberOfTiles() {
        console.log(this.map.filter((tile) => tile.type === 'tile').length);
        return this.map.filter((tile) => tile.value === 'tile').length;
    }
}
