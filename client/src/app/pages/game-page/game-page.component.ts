import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { RouterLink } from '@angular/router';
import { CharacterFormComponent } from '@app/components/character-form/character-form.component';
import { GameListComponent } from '@app/components/game-list/game-list.component';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { FormPlayer } from '@app/interfaces/form-player';
import { Game } from '@app/interfaces/game';
import { AppMaterialModule } from '@app/modules/material.module';

@Component({
    selector: 'app-game-page',
    templateUrl: './game-page.component.html',
    styleUrls: ['./game-page.component.scss'],
    imports: [GameListComponent, RouterLink, AppMaterialModule, HomeButtonComponent, MatTabsModule, CharacterFormComponent],
})
export class GamePageComponent implements OnInit {
    @Output() adminStatus = new EventEmitter<boolean>();

    isFormValid = false;
    isGameSelected = false;
    currentTabIndex = 0;
    isAdmin = false;
    //isGameConfirmed = false; pour empecher que le joueur modifie sont character apres avoir click on confirmer button.  || isGameConfirmed dans 2ieme tab
    selectedGame: Game | null = null;
    formInfo: FormPlayer | null = null;

    //constructor(private gameService: GameService) {}

    @ViewChild(GameListComponent) gameListComponent: GameListComponent;

    ngOnInit(): void {
        this.adminStatus.emit(this.isAdmin);
    }

    formValidityCheck(validity: boolean) {
        this.isFormValid = validity;
    }

    onGameSelected(game: Game): void {
        this.selectedGame = game;
        this.isGameSelected = true;
    }

    onFormCompleted(form: FormPlayer) {
        this.formInfo = form;
    }

    goToNextTab(): void {
        this.checkGameAvailability();
        if (!this.selectedGame) {
            this.currentTabIndex = 0;
            return;
        }
        this.currentTabIndex += 1;
    }

    goToPreviousTab(): void {
        this.checkGameAvailability();
        if (!this.selectedGame) {
            this.currentTabIndex = 0;
            return;
        }
        this.currentTabIndex -= 1;
    }

    checkGameAvailability() {
        if(this.selectedGame)
            this.gameListComponent.selectGame(this.selectedGame);
        if (!this.selectedGame) {
            this.currentTabIndex = 0;
        }
    }
    
}
