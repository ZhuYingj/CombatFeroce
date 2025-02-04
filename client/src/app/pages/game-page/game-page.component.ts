import { Component, EventEmitter, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';
import { Router } from '@angular/router';
import { CharacterFormComponent } from '@app/components/character-form/character-form.component';
import { GameListComponent } from '@app/components/game-list/game-list.component';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { PopupDialogComponent } from '@app/components/popup-dialog/popup-dialog.component';
import { FormPlayer } from '@app/interfaces/form-player';
import { AppMaterialModule } from '@app/modules/material.module';
import { GameDataFormService } from '@app/services/game-data-form.service';
import { InGameService } from '@app/services/in-game.service';

const DEFAULT_TAB_INDEX = 0;

@Component({
    selector: 'app-game-page',
    templateUrl: './game-page.component.html',
    styleUrls: ['./game-page.component.scss'],
    imports: [GameListComponent, AppMaterialModule, HomeButtonComponent, MatTabsModule, CharacterFormComponent],
})
export class GamePageComponent {
    reloadEvent = new EventEmitter<void>();

    currentTabIndex = DEFAULT_TAB_INDEX;

    readonly dialog = inject(MatDialog);
    readonly gameDataForm = inject(GameDataFormService);
    readonly inGameService = inject(InGameService);

    constructor(private router: Router) {}

    onFormCompleted(form: FormPlayer) {
        this.gameDataForm.setFormInfo(form);
    }

    async goToNextTab() {
        await this.checkGameAvailability();
        if (this.gameDataForm.getSelectedGame()) {
            this.currentTabIndex += 1;
        }
    }

    async goToPreviousTab() {
        await this.checkGameAvailability();
        if (this.gameDataForm.getSelectedGame()) {
            this.currentTabIndex -= 1;
        }
    }

    async checkGameAvailability() {
        const isGameValid = await this.gameDataForm.isGameAvailable();
        if (!isGameValid) {
            this.currentTabIndex = DEFAULT_TAB_INDEX;
            this.dialog.open(PopupDialogComponent);
        }
    }

    async navigateToLobby() {
        await this.checkGameAvailability();
        if (this.gameDataForm.isGameAndFormValid()) {
            this.inGameService.addPlayerToGame(this.gameDataForm.getFormInfo());
            this.inGameService.setSelectedGame(this.gameDataForm.getSelectedGame());
            this.router.navigate(['/lobby']);
        }
    }
}
