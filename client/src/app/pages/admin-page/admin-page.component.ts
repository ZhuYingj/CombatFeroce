import { Component, inject, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router } from '@angular/router';
import { GameCreateFormComponent } from '@app/components/game-create-form/game-create-form.component';
import { GameListComponent } from '@app/components/game-list/game-list.component';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { Game } from '@app/interfaces/game';
import { GameDataFormService } from '@app/services/game-data-form.service';
import { GameService } from '@app/services/game-services/game.service';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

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
export class AdminPageComponent {
    @ViewChild(GameListComponent) gameListComponent!: GameListComponent;
    isAdmin: boolean = true;
    games: Game[] = [];
    isGameSelected = false;

    readonly dialog = inject(MatDialog);
    gameDataForm = inject(GameDataFormService);
    snackBar = inject(MatSnackBar);

    constructor(
        private gameService: GameService,
        private router: Router,
    ) {}

    openDialog() {
        const dialogRef = this.dialog.open(GameCreateFormComponent);
        dialogRef.afterClosed().subscribe();
    }

    deleteGame(): void {
        const selectedGame = this.gameDataForm.getSelectedGame();
        if (selectedGame) {
            this.gameService.deleteGame(selectedGame.id).subscribe({
                next: () => {
                    this.gameListComponent.loadGameList();
                    this.gameDataForm.clearSelectedGame();
                    this.isGameSelected = false;
                    this.snackBar.open('Le jeu a déjà été supprimé.', 'Fermer', {
                        duration: 3000,
                    });
                },
            });
        }
    }

    navigateToEditGame(): void {
        const selectedGame = this.gameDataForm.getSelectedGame();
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

    onGameSelected(): void {
        this.isGameSelected = Boolean(this.gameDataForm.getSelectedGame());
    }
}
