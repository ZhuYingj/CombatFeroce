import { Component, Output, EventEmitter } from '@angular/core';
import { WallComponent } from './wall/wall.component';
import { IceComponent } from './ice/ice.component';
import { WaterComponent } from './water/water.component';
import { DoorComponent } from './door/door.component';
import { TileTypes } from '@app/interfaces/tile';

@Component({
    selector: 'app-toolbox',
    imports: [WallComponent, IceComponent, WaterComponent, DoorComponent],
    templateUrl: './toolbox.component.html',
    styleUrl: './toolbox.component.scss',
})
export class ToolboxComponent {
    selectedComponent: string = 'generic';

    @Output()
    selectedComponentEvent = new EventEmitter<TileTypes>();

    selectComponent(componentName: string): void {
        this.selectedComponent = this.selectedComponent === componentName ? 'generic' : componentName;
        let tileType: TileTypes;
        switch(this.selectedComponent){
            case 'generic':
                tileType = TileTypes.GENERIC;
                break;
            case 'water':
                tileType = TileTypes.WATER;
                break;
            case 'door':
                tileType = TileTypes.DOORCLOSED;
                break;
            case 'ice':
                tileType = TileTypes.ICE;
                break;
            case 'wall':
                tileType = TileTypes.WALL;
                break;
            default:
                tileType = TileTypes.GENERIC;
                break;
        }
        
        this.selectedComponentEvent.emit(tileType);
        console.log(this.selectedComponent);
    }
}
