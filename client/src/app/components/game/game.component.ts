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
  
  isVisible: any;
  toggleVisibility(): void {
    this.isVisible = !this.isVisible; 
  }
  deleteGame(): void {
    console.log("in delete game");
    console.log("with id", this.game.id)
    this.gameService.deleteGame(this.game.id).subscribe({
      next: () => {
        console.log(`Game deleted successfully: ${this.game.name}`);
      },
      error: (error) => {
        this.error = `Error deleting game: ${error.message}`;
        //console.error(this.error);
      },
    });
  }
  functionPrint():void{
    console.log("Hello");
  }
    
}
