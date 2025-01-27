import { Component } from '@angular/core';
import { ToolboxComponent } from '@app/components/toolbox/toolbox.component';
import { MapComponent } from '@app/components/map/map.component';
import { ObjectContainerComponent } from '@app/components/object-container/object-container.component';

@Component({
    selector: 'app-edit-page',
    templateUrl: './edit-page.component.html',
    styleUrls: ['./edit-page.component.scss'],
    imports: [ToolboxComponent, MapComponent, ObjectContainerComponent],
})
export class EditPageComponent {
    currentTile:string;


    selectTile(tile:string){
        this.currentTile = tile;
        console.log(`current selected tile: ${this.currentTile}`);
    }
}
