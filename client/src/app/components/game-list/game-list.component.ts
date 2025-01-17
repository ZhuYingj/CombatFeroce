import { Component } from '@angular/core';
import { GameComponent } from '../game/game.component';
import { Game } from '@app/interfaces/game';

@Component({
  selector: 'app-game-list',
  imports: [GameComponent],
  templateUrl: './game-list.component.html',
  styleUrl: './game-list.component.scss'
})
export class GameListComponent {
  games:Game[]=[];
}
