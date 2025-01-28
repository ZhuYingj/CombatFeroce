import { DatePipe, NgClass } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Game } from '@app/interfaces/game';
import { GameService } from '@app/services/game-services/game.service';

@Component({
    selector: 'app-game',
    imports: [DatePipe, NgClass],
    templateUrl: './game.component.html',
    styleUrl: './game.component.scss',
})
export class GameComponent {
    @Input() isSelected: boolean = false;
    @Input() game!: Game;
    @Input() isAdmin: boolean;

    @Output() gameSelected = new EventEmitter<Game>();

    isVisible: unknown;
    
    sendSelectGame(): void {
        this.isSelected = true;
        this.gameSelected.emit(this.game);
        // alert(`${game.name} was selected`);
    }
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

  navigateToEdit():void{
    window.location.href = 'http://localhost:4200/#/edit';
    console.log("Navigating to edit page");
  }
    
}
