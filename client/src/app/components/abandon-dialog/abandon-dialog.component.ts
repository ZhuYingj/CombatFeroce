import { Component, EventEmitter, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogActions, MatDialogClose, MatDialogContent, MatDialogTitle } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-abandon-dialog',
    imports: [MatButtonModule, MatDialogActions, MatDialogClose, MatDialogTitle, MatDialogContent, MatIconModule],
    templateUrl: './abandon-dialog.component.html',
    styleUrl: './abandon-dialog.component.scss',
})
export class AbandonDialogComponent {
    @Output() abandonEvent = new EventEmitter<void>();
}
