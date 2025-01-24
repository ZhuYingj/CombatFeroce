import { Component } from '@angular/core';
import { ToolboxComponent } from '@app/components/toolbox/toolbox.component';
import { MapComponent } from '@app/components/map/map.component';

@Component({
    selector: 'app-edit-page',
    templateUrl: './edit-page.component.html',
    styleUrls: ['./edit-page.component.scss'],
    imports: [ToolboxComponent, MapComponent],
})
export class EditPageComponent {
    currentTile:string;


    selectTile(tile:string){
        this.currentTile = tile;
        console.log(`current selected tile: ${this.currentTile}`);
    }
}
