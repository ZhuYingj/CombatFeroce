import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Game } from '@app/interfaces/game';
import { GameService } from '@app/services/game-services/game.service';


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
})
export class AdminPageComponent {
    readonly dialog = inject(MatDialog);
    http = inject(HttpClient);

    openDialog() {
        const dialogRef = this.dialog.open(GameCreateFormComponent);
        dialogRef.afterClosed().subscribe((result) => {
            //console.log(`Dialog result: ${result}`);
        });
    }

    getGameById(id: string) {
        const gameService = new GameService(this.http);
        gameService.getGameById(id).subscribe((response) => {
            console.log(response);
        });
    }

    getGameByNameButton(name: string) {
        const gameService = new GameService(this.http);
        gameService.getGameByName(name).subscribe((response) => {
            console.log(response);
        });
        
        //* Ou bien on peut faire ca 
        // let gameData: any;
        // gameService.getGameByName('Pixel Racers').subscribe((response) => {
        //     gameData = response;
        //     console.log(gameData);
        // });
        // console.log(gameData);
    }

    saveGame() { //ajouter le parametre game:GAME
        const gameService = new GameService(this.http);
        const game: Game = {
            description: "test",
            id: "7",
            imageUrl: "..\\..\\..\\assets\\jeu7.png",
            isVisible: true,
            lastModified: new Date(),
            mode: "Single Player",
            name: "Whale Rider",
            size: "Large",
        };

        gameService.addGame(game).subscribe((response) => {
            console.log(response);
        });
    }

    deleteGame() {
        const gameService = new GameService(this.http);
        gameService.deleteGame('7').subscribe((response) => {
            console.log(response);
        });
    }
}
