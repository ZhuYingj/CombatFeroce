import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { InGameService } from '@app/services/in-game.service';
import { BehaviorSubject } from 'rxjs';

@Component({
    selector: 'app-main-page',
    templateUrl: './main-page.component.html',
    styleUrls: ['./main-page.component.scss'],
    imports: [RouterLink],
})
export class MainPageComponent {
    readonly title: string = 'LOG2990';
    message: BehaviorSubject<string> = new BehaviorSubject<string>('');

    constructor(
        private inGameService: InGameService,
        private router: Router,
    ) {}

    navigateToGameOrLobby() {
        if (this.inGameService.selectedGame && this.inGameService.players) {
            this.router.navigate(['/lobby']);
        } else {
            this.router.navigate(['/game']);
        }
    }
}
