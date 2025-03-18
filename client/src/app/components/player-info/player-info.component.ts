import { Component, Input } from '@angular/core';
import { FormPlayer } from '@common/interfaces/form-player';

@Component({
    selector: 'app-player-info',
    imports: [],
    templateUrl: './player-info.component.html',
    styleUrl: './player-info.component.scss',
})
export class PlayerInfoComponent {
    @Input() player: FormPlayer;
    @Input() remainingActions: number;
    @Input() maxHealth: number;
}
