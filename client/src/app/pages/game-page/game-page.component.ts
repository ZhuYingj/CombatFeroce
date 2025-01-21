import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GameListComponent } from '@app/components/game-list/game-list.component';
import { AppMaterialModule } from '@app/modules/material.module';

@Component({
    selector: 'app-game-page',
    templateUrl: './game-page.component.html',
    styleUrls: ['./game-page.component.scss'],
    imports: [GameListComponent, RouterLink, AppMaterialModule],
})
export class GamePageComponent {
    goPreviousPage() : void {
        window.history.back();
    }
}