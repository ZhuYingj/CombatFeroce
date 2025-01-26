import { Component, Input } from '@angular/core';
import { Game } from '@app/interfaces/game';
import { GameService } from '@app/services/game-services/game.service';

@Component({
    selector: 'app-game',
    imports: [],
    templateUrl: './game.component.html',
    styleUrl: './game.component.scss',
})
export class GameComponent {

  @Input() game!: Game ;
  error: string;
  
  constructor(private gameService: GameService) {}

  toggleVisibility(): void {
    this.game.isVisible = !this.game.isVisible; 
  }
  deleteGame(): void {
    console.log("in delete game");
    console.log("with id", this.game.id)
    this.gameService.deleteGame(this.game.id).subscribe({
      next: (response) => {
        let responseString = JSON.stringify(response);
        let responseParsed = JSON.parse(responseString);
        responseParsed.acknowledged ? responseParsed.deletedCount : console.log("Game not deleted");
        if (responseParsed.deletedCount == 0) {
          alert("Le jeu a déjà été supprimé.");
        }
        console.log(`Game deleted successfully: ${this.game.name}`);
      },
      error: (error) => {
        this.error = `Error deleting game: ${error.message}`;
      },
    });
  }

  functionPrint():void{
    console.log("Hello");
  }
    
}
