import { Component, EventEmitter, Output } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TileTypes } from '@common/enums/tile-type';
import { ToolboxSelectTileComponent } from '@app/components/toolbox-select-tile/toolbox-select-tile.component';

@Component({
    selector: 'app-toolbox',
    imports: [ToolboxSelectTileComponent, MatTooltipModule],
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
