import { Component, EventEmitter, inject, Output, ViewChild } from '@angular/core';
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

@Component({
    selector: 'app-game-page',
    templateUrl: './game-page.component.html',
    styleUrls: ['./game-page.component.scss'],
    imports: [GameListComponent, AppMaterialModule, HomeButtonComponent, MatTabsModule, CharacterFormComponent],
})
export class GamePageComponent {
    @ViewChild(GameListComponent) gameListComponent: GameListComponent;
    @Output() adminStatus = new EventEmitter<boolean>();

    isFormValid = false;
    currentTabIndex = 0;
    //readonly isAdmin = false;
    readonly dialog = inject(MatDialog);
    readonly gameDataForm = inject(GameDataFormService); //rajouter le readonly
    private isGameSelected = false;

    constructor(private router: Router) {
    }

    // ngOnInit(): void {
    //     //this.adminStatus.emit(this.isAdmin);

    // }

    formValidityCheck(validity: boolean) {
        this.isFormValid = validity;
    }

    onGameSelected(): void {
        this.isGameSelected = Boolean(this.gameDataForm.getSelectedGame());
    }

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
        const hadSelectedGame = this.isGameSelected;
        const game = this.gameDataForm.getSelectedGame();
        if (game)
            await this.gameListComponent.selectGame(game);
        if (!this.isGameSelected && hadSelectedGame) {
            this.currentTabIndex = 0;
            this.dialog.open(PopupDialogComponent);
        }
    }

    async navigateToLobby() {
        await this.checkGameAvailability();
        if (this.gameDataForm.isGameAndFormValid()) {
            this.router.navigate(['/lobby']);
        }
    }
}
