import { Component, EventEmitter, OnInit, Output } from '@angular/core';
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
    isFormValid = false;
    isGameSelected = false;
    currentTabIndex = 0;
    isAdmin = false;
    selectedGame: Game | null = null;
    formInfo: FormPlayer | null = null;

    @Output() adminStatus = new EventEmitter<boolean>();

    ngOnInit(): void {
        this.adminStatus.emit(false);
    }
    

    formValidityCheck (validity : boolean) {
        this.isFormValid = validity;
    }
    onGameSelected(game: Game): void {
        this.isGameSelected = true;
        this.selectedGame = game;
        //alert(`${this.selectedGame.name} was selected`);
    }

    onFormCompleted(form : FormPlayer) {
        this.formInfo = form;
    }

    goToNextTab(): void {
        this.currentTabIndex += 1;
    }

    goToPreviousTab(): void {
        this.currentTabIndex -= 1;
    }
}