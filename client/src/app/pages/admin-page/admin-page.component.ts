import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { GameCreateFormComponent } from '@app/components/game-create-form/game-create-form.component';
import { GameListComponent } from '@app/components/game-list/game-list.component';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { Game } from '@app/interfaces/game';
import { GameDataFormService } from '@app/services/game-data-form.service';

@Component({
    selector: 'app-admin-page',
    imports: [
        HomeButtonComponent,
        GameListComponent,
        MatFormFieldModule,
        MatInputModule,
        FormsModule,
        MatButtonModule,
        MatDialogModule,
        MatSnackBarModule,
    ],
    templateUrl: './admin-page.component.html',
    styleUrl: './admin-page.component.scss',
})
export class AdminPageComponent implements OnInit {
    games: Game[] = [];
    readonly snackBar = inject(MatSnackBar);
    readonly dialog = inject(MatDialog);
    readonly gameDataForm = inject(GameDataFormService);

    constructor(private router: Router) {}

    ngOnInit(): void {
        this.gameDataForm.isAdmin = true;
    }

    openDialog(): void {
        const dialogRef = this.dialog.open(GameCreateFormComponent);
        dialogRef.afterClosed().subscribe();
    }

    deleteGame(): void {
        this.gameDataForm.deleteSelectedGame();
    }

    navigateToEditGame(): void {
        const selectedGame = this.gameDataForm.selectedGame;
        if (selectedGame) {
            this.router.navigate(['/edit'], {
                queryParams: {
                    gameId: selectedGame.id,
                    gameMode: selectedGame.mode,
                    gameSize: selectedGame.size,
                },
            });
        }
    }
}
