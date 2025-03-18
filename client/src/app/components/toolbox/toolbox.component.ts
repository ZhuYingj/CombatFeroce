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
                tileType = TileTypes.Generic;
                break;
            case 'water':
                tileType = TileTypes.Water;
                break;
            case 'door':
                tileType = TileTypes.DoorClosed;
                break;
            case 'ice':
                tileType = TileTypes.Ice;
                break;
            case 'wall':
                tileType = TileTypes.Wall;
                break;
            default:
                tileType = TileTypes.None;
                break;
        }
        this.selectedComponentEvent.emit(tileType);
    }
}
