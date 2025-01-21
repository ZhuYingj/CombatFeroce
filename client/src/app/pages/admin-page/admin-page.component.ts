import { Component } from '@angular/core';
import { GameListComponent } from '@app/components/game-list/game-list.component';

@Component({
    selector: 'app-admin-page',
    imports: [GameListComponent],
    templateUrl: './admin-page.component.html',
    styleUrl: './admin-page.component.scss',
})
export class AdminPageComponent {}
