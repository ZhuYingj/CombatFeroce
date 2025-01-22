import { Component } from '@angular/core';
import { ToolboxComponent } from '@app/components/toolbox/toolbox.component';

@Component({
    selector: 'app-edit-page',
    templateUrl: './edit-page.component.html',
    styleUrls: ['./edit-page.component.scss'],
    imports: [ToolboxComponent],
})
export class EditPageComponent {}
