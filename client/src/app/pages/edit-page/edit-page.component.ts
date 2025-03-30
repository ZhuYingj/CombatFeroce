import { NgClass } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { MapComponent } from '@app/components/map/map.component';
import { ObjectToolbarComponent } from '@app/components/object-toolbar/object-toolbar.component';
import { ToolboxComponent } from '@app/components/toolbox/toolbox.component';
import { EditGameService } from '@app/services/edit-game-services/edit-game.service';
import { MapEditService } from '@app/services/map-edit-services/map-edit.service';

@Component({
    selector: 'app-edit-page',
    templateUrl: './edit-page.component.html',
    styleUrls: ['./edit-page.component.scss'],
    imports: [ToolboxComponent, MapComponent, ObjectToolbarComponent, FormsModule, HomeButtonComponent, NgClass],
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class EditPageComponent implements OnInit {
    editGameService = inject(EditGameService);
    mapEditService = inject(MapEditService);

    ngOnInit() {
        this.editGameService.initializeEditPage();
        this.mapEditService.resetMap();
    }
}
