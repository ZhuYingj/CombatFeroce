import { Component, EventEmitter, Output } from '@angular/core';
import { TileTypes } from '@common/enums/tile-type';
import { ToolboxSelectTileComponent } from './toolbox-select-tile/toolbox-select-tile.component';
// import { DoorComponent } from './door/door.component';
// import { IceComponent } from './ice/ice.component';
// import { WallComponent } from './wall/wall.component';
// import { WaterComponent } from './water/water.component';


@Component({
    selector: 'app-toolbox',
    imports: [ToolboxSelectTileComponent],
    templateUrl: './toolbox.component.html',
    styleUrl: './toolbox.component.scss',
})
export class ToolboxComponent {
    @Output() selectedComponentEvent = new EventEmitter<TileTypes>();

    selectedComponent: string = 'generic';

    selectComponent(componentName: string): void {
        this.selectedComponent = this.selectedComponent === componentName ? '' : componentName;
        let tileType: TileTypes;
        switch (this.selectedComponent) {
            case 'generic':
                tileType = TileTypes.GENERIC;
                break;
            case 'water':
                tileType = TileTypes.WATER;
                break;
            case 'door':
                tileType = TileTypes.DOOR_CLOSED;
                break;
            case 'ice':
                tileType = TileTypes.ICE;
                break;
            case 'wall':
                tileType = TileTypes.WALL;
                break;
            default:
                tileType = TileTypes.NONE;
                break;
        }
        this.selectedComponentEvent.emit(tileType);
    }
}
