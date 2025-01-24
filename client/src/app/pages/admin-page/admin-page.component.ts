import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { GameCreateFormComponent } from '@app/components/game-create-form/game-create-form.component';
import { GameListComponent } from '@app/components/game-list/game-list.component';
export interface FormData {
    gamemode: string;
    gamesize: string;
}

@Component({
    selector: 'app-admin-page',
    imports: [GameListComponent, MatFormFieldModule, MatInputModule, FormsModule, MatButtonModule, MatDialogModule],
    templateUrl: './admin-page.component.html',
    styleUrl: './admin-page.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPageComponent {
    readonly dialog = inject(MatDialog);
    openDialog() {
        const dialogRef = this.dialog.open(GameCreateFormComponent);
        dialogRef.afterClosed().subscribe((result) => {
            //console.log(`Dialog result: ${result}`);
        });
    }
}
