import { Component, Input } from '@angular/core';
import { FormPlayer } from '@app/interfaces/form-player';

@Component({
  selector: 'app-player-info',
  imports: [],
  templateUrl: './player-info.component.html',
  styleUrl: './player-info.component.scss'
})
export class PlayerInfoComponent {
  @Input() player: FormPlayer;
}
