import { Component, Input } from '@angular/core';
import { Lobby } from '@common/interfaces/lobby';

@Component({
    selector: 'app-game-info',
    imports: [],
    templateUrl: './game-info.component.html',
    styleUrl: './game-info.component.scss',
})
export class GameInfoComponent {
    @Input() lobby: Lobby;
}
