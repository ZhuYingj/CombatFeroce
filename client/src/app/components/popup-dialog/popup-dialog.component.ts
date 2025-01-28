import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';

@Component({
    selector: 'app-popup-dialog',
    imports: [MatDialogModule, MatButtonModule],
    templateUrl: './popup-dialog.component.html',
    styleUrl: './popup-dialog.component.scss',
})
export class PopupDialogComponent {}
