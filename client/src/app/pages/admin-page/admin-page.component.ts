import { Component, inject, OnInit, ViewChild } from '@angular/core';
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

@Component({
    selector: 'app-admin-page',
    imports: [HomeButtonComponent, GameListComponent, MatFormFieldModule, MatInputModule, FormsModule, MatButtonModule, MatDialogModule],
    templateUrl: './admin-page.component.html',
    styleUrl: './admin-page.component.scss',
})
export class AdminPageComponent implements OnInit {
    @ViewChild(GameListComponent) gameListComponent!: GameListComponent;

    games: Game[] = [];
    //isGameSelected = false;

    readonly dialog = inject(MatDialog);
    readonly gameDataForm = inject(GameDataFormService);

    constructor(private router: Router) {}

    ngOnInit(): void {
        this.gameDataForm.setAdmin();
    }

    openDialog() {
        const dialogRef = this.dialog.open(GameCreateFormComponent);
        dialogRef.afterClosed().subscribe((result) => {
        });
    }

    deleteGame() {
        // const selectedGame = this.gameDataForm.getSelectedGame();
        // if (selectedGame) {
        //     this.gameService.deleteGame(selectedGame.id).subscribe({
        //         next: (response) => {
        //             const responseString = JSON.stringify(response);
        //             const responseParsed = JSON.parse(responseString);
        //             responseParsed.acknowledged ? responseParsed.deletedCount : console.log("Game not deleted");
        //             this.gameListComponent.loadGameList();
        //             this.gameDataForm.clearSelectedGame();
        //             this.isGameSelected = false;
        //             if (responseParsed.deletedCount === 0) {
        //                 alert("Le jeu a déjà été supprimé.");
        //             }
        //         },
        //         error: (error) => {
        //             error = `Error deleting game: ${error.message}`;
        //         },
        //     });
        // }
        this.gameDataForm.deleteSelectedGame();
        this.gameListComponent.loadGameList();
    }

    navigateToEditGame(): void {
        const selectedGame = this.gameDataForm.getSelectedGame();
        if (selectedGame) {
            this.router.navigate(['/edit'], {
                queryParams: {
                    gameName: selectedGame.name,
                    gameDescription: selectedGame.description,
                    gameMode: selectedGame.mode,
                    gameSize: selectedGame.size,
                },
            });
        }
    }

    // onGameSelected(): void {
    //     this.isGameSelected = Boolean(this.gameDataForm.getSelectedGame());
    // }

}
