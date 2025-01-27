import { Component } from '@angular/core';
import { ToolboxComponent } from '@app/components/toolbox/toolbox.component';
import { MapComponent } from '@app/components/map/map.component';
import { ObjectToolbarComponent } from "../../components/object-toolbar/object-toolbar.component";
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-edit-page',
    templateUrl: './edit-page.component.html',
    styleUrls: ['./edit-page.component.scss'],
    imports: [ToolboxComponent, MapComponent, ObjectToolbarComponent],
})
export class EditPageComponent {
    currentTile:string;

    constructor(private route:ActivatedRoute){}

    ngOnInit(){
        const gamemode = this.route.snapshot.queryParamMap.get("gamemode");
        const gamesize = this.route.snapshot.queryParamMap.get("gamesize");
        console.log(gamemode? gamemode: "no gamemode query"); //null if none
        console.log(gamesize? gamesize: "no gamesize query");
    }

    selectTile(tile:string){
        this.currentTile = tile;
        console.log(`current selected tile: ${this.currentTile}`);
    }
}
