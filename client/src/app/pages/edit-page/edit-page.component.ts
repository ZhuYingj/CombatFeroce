import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { MapComponent } from '@app/components/map/map.component';
import { ToolboxComponent } from '@app/components/toolbox/toolbox.component';
import { EditGameService } from '@app/services/edit-game.service';
import { ObjectToolbarComponent } from '../../components/object-toolbar/object-toolbar.component';

@Component({
    selector: 'app-edit-page',
    templateUrl: './edit-page.component.html',
    styleUrls: ['./edit-page.component.scss'],
    imports: [ToolboxComponent, MapComponent, ObjectToolbarComponent, FormsModule, HomeButtonComponent],
})
export class EditPageComponent implements OnInit {
    editGameService = inject(EditGameService);

    ngOnInit() {
        this.editGameService.initializeEditPage();
    }
}
