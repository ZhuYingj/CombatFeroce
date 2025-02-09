import { Component, EventEmitter, inject, OnInit, Output, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';
import { Router } from '@angular/router';
import { CharacterFormComponent } from '@app/components/character-form/character-form.component';
import { GameListComponent } from '@app/components/game-list/game-list.component';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { PopupDialogComponent } from '@app/components/popup-dialog/popup-dialog.component';
import { FormPlayer } from '@app/interfaces/form-player';
import { Game } from '@app/interfaces/game';
import { AppMaterialModule } from '@app/modules/material.module';
import { GameDataFormService } from '@app/services/game-data-form.service';

@Component({
    selector: 'app-game-page',
    templateUrl: './game-page.component.html',
    styleUrls: ['./game-page.component.scss'],
    imports: [GameListComponent, AppMaterialModule, HomeButtonComponent, MatTabsModule, CharacterFormComponent],
})
export class GamePageComponent implements OnInit {
    @ViewChild(GameListComponent) gameListComponent: GameListComponent;
    @Output() adminStatus = new EventEmitter<boolean>();

    isFormValid = false;
    isGameSelected = false;
    currentTabIndex = 0;
    isAdmin = false;
    // isGameConfirmed = false; pour empecher que le joueur modifie sont character apres avoir click on confirmer button.  || isGameConfirmed dans 2ieme tab
    selectedGame: Game | null = null;
    formInfo: FormPlayer | null = null;

    readonly dialog = inject(MatDialog);

    constructor(private router: Router, private gameDataForm: GameDataFormService) {}

    ngOnInit(): void {
        this.adminStatus.emit(this.isAdmin);
    }

    formValidityCheck(validity: boolean) {
        this.isFormValid = validity;
    }

    onGameSelected(game: Game): void {
        if (!game) {
            this.selectedGame = null;
            this.isGameSelected = false;
            return;
        }
        this.selectedGame = game;
        this.isGameSelected = true;
    }

    onFormCompleted(form: FormPlayer) {
        this.formInfo = form;
    }

    async goToNextTab() {
        await this.checkGameAvailability();
        if (this.selectedGame) {
            this.currentTabIndex += 1;
        }
    }

    async goToPreviousTab() {
        await this.checkGameAvailability();
        if (this.selectedGame) {
            this.currentTabIndex -= 1;
        }
    }

    async checkGameAvailability() {
        const hadSelectedGame = this.isGameSelected;
        if (this.selectedGame) await this.gameListComponent.selectGame(this.selectedGame);
        if (!this.isGameSelected && hadSelectedGame) {
            this.currentTabIndex = 0;
            this.dialog.open(PopupDialogComponent);
        }
    }

    async navigateToLobby() {
        await this.checkGameAvailability();
        if (this.selectedGame && this.formInfo) {
            this.gameDataForm.setFormInfo(this.formInfo);
            this.gameDataForm.setSelectedGame(this.selectedGame);
            this.router.navigate(['/lobby']);
        }
    }
}
