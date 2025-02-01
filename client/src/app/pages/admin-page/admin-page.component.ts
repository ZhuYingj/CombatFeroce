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
import { GameService } from '@app/services/game-services/game.service';

@Component({
    selector: 'app-admin-page',
    imports: [HomeButtonComponent, GameListComponent, MatFormFieldModule, MatInputModule, FormsModule, MatButtonModule, MatDialogModule],
    templateUrl: './admin-page.component.html',
    styleUrl: './admin-page.component.scss',
})
export class AdminPageComponent {

    @ViewChild(GameListComponent) gameListComponent!: GameListComponent;

    isAdmin: boolean = true;
    readonly dialog = inject(MatDialog);
    games: Game[] = [];
    selectedGame: Game | null = null;
    isGameSelected = false;

    constructor(private gameService: GameService, private router: Router) {}

    openDialog() {
        const dialogRef = this.dialog.open(GameCreateFormComponent);
        dialogRef.afterClosed().subscribe((result) => {
        });
    }

    deleteGame(): void {
        if (this.selectedGame) {
            this.gameService.deleteGame(this.selectedGame.id).subscribe({
                next: (response) => {
                    const responseString = JSON.stringify(response);
                    const responseParsed = JSON.parse(responseString);
                    responseParsed.acknowledged ? responseParsed.deletedCount : console.log("Game not deleted");
                    this.gameListComponent.loadGameList();
                    this.selectedGame = null;
                    this.isGameSelected = false;
                    if (responseParsed.deletedCount === 0) {
                        alert("Le jeu a déjà été supprimé.");
                    }
                },
                error: (error) => {
                    error = `Error deleting game: ${error.message}`;
                },
            });
        }
        
    }

    navigateToEdit(): void {
        this.router.navigate(['/edit']);
    }

    modifyGame(): void {
        if (this.selectedGame) {
            this.router.navigate(['/edit'], {
                queryParams: {
                    gameName: this.selectedGame.name,
                    gameDescription: this.selectedGame.description,
                    gameMode: this.selectedGame.mode,
                    gameSize: this.selectedGame.size,
                },
            }); 
        }
    }

    onGameSelected(game: Game): void {
        if (!game) {
            this.selectedGame = null;
            this.isGameSelected = false;
            return;
        }
        this.selectedGame = game;
        this.isGameSelected = true;
    }

}
