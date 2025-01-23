import { Component } from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { RouterLink } from '@angular/router';
import { CharacterFormComponent } from '@app/components/character-form/character-form.component';
import { GameListComponent } from '@app/components/game-list/game-list.component';
import { ReturnButtonComponent } from '@app/components/return-button/return-button.component';
import { AppMaterialModule } from '@app/modules/material.module';

@Component({
    selector: 'app-game-page',
    templateUrl: './game-page.component.html',
    styleUrls: ['./game-page.component.scss'],
    imports: [GameListComponent, RouterLink, AppMaterialModule, ReturnButtonComponent, MatTabsModule, CharacterFormComponent],
})

export class GamePageComponent {
    isFormValid = false;
    isGameSelected = false;
    currentTabIndex = 0;

    formValidityCheck (validity : boolean) {
        this.isFormValid = validity;
    }
    onGameSelected(validity: boolean): void {
        this.isGameSelected = validity;
    }

    goToNextTab(): void {
        this.currentTabIndex += 1;
    }

    goToPreviousTab(): void {
        this.currentTabIndex -= 1;
    }
}