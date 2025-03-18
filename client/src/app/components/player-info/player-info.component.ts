import { Component, Input, OnInit } from '@angular/core';
import { FormPlayer } from '@common/interfaces/form-player';

@Component({
    selector: 'app-player-info',
    imports: [],
    templateUrl: './player-info.component.html',
    styleUrl: './player-info.component.scss',
})
export class PlayerInfoComponent implements OnInit {
    @Input() player: FormPlayer;
    @Input() remainingActions: number;
    maxHealth: number;

    ngOnInit(): void {
        this.maxHealth = this.player.stats.health;
    }
}
