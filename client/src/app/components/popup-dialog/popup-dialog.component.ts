import { Component, Inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';

@Component({
    selector: 'app-popup-dialog',
    imports: [MatDialogModule, MatButtonModule],
    templateUrl: './popup-dialog.component.html',
    styleUrl: './popup-dialog.component.scss',
})
export class PopupDialogComponent {
    constructor(@Inject(MAT_DIALOG_DATA) public message : String) {}
}
