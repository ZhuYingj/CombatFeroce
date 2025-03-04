import { Component, CUSTOM_ELEMENTS_SCHEMA, EventEmitter, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';
import { Router } from '@angular/router';
import { CharacterFormComponent } from '@app/components/character-form/character-form.component';
import { GameListComponent } from '@app/components/game-list/game-list.component';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { PopupDialogComponent } from '@app/components/popup-dialog/popup-dialog.component';
import { AppMaterialModule } from '@app/modules/material.module';
import { GameDataFormService } from '@app/services/game-data-form-services/game-data-form.service';
import { InGameService } from '@app/services/in-game-services/in-game.service';

@Component({
    selector: 'app-game-page',
    templateUrl: './game-page.component.html',
    styleUrls: ['./game-page.component.scss'],
    imports: [GameListComponent, AppMaterialModule, HomeButtonComponent, MatTabsModule, CharacterFormComponent],
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class GamePageComponent {
    reloadEvent = new EventEmitter<void>();
    readonly defaultTabIndex: number = 0;
    readonly dialog = inject(MatDialog);
    readonly gameDataForm = inject(GameDataFormService);
    readonly inGameService = inject(InGameService);
    currentTabIndex = this.defaultTabIndex;
    private readonly router = inject(Router);
    private readonly gameDeletedMessage: string = 'Le jeu sélectionné a été supprimé ou caché';

    async goToNextTab() {
        await this.checkGameAvailability();
        if (this.gameDataForm.selectedGame) {
            this.currentTabIndex += 1;
        }
    }

    async goToPreviousTab() {
        await this.checkGameAvailability();
        if (this.gameDataForm.selectedGame) {
            this.currentTabIndex -= 1;
        }
    }

    async checkGameAvailability() {
        const isGameValid = await this.gameDataForm.isGameAvailable();
        if (!isGameValid) {
            this.currentTabIndex = this.defaultTabIndex;
            this.dialog.open(PopupDialogComponent, { data: this.gameDeletedMessage });
        }
    }

    async navigateToLobby() {
        await this.checkGameAvailability();
        if (this.gameDataForm.isGameAndFormValid()) {
            this.inGameService.addPlayerToGame(this.gameDataForm.formInfo);
            this.inGameService.selectedGame = this.gameDataForm.selectedGame;
            this.router.navigate(['/lobby']);
        }
    }
}
