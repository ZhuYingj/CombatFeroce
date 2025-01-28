import { Component, Output, EventEmitter } from '@angular/core';
import { WallComponent } from './wall/wall.component';
import { IceComponent } from './ice/ice.component';
import { WaterComponent } from './water/water.component';
import { DoorComponent } from './door/door.component';

@Component({
    selector: 'app-toolbox',
    imports: [WallComponent, IceComponent, WaterComponent, DoorComponent],
    templateUrl: './toolbox.component.html',
    styleUrl: './toolbox.component.scss',
})
export class ToolboxComponent {
    selectedComponent: string | undefined = undefined;

    @Output()
    selectedComponentEvent = new EventEmitter<string>();

    selectComponent(componentName: string): void {
        this.selectedComponent = this.selectedComponent === componentName ? undefined : componentName;
        this.selectedComponentEvent.emit(this.selectedComponent);
        console.log(this.selectedComponent);
    }
}
