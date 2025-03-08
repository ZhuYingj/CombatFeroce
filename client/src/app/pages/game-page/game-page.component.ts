import { StepperSelectionEvent } from '@angular/cdk/stepper';
import { NgClass } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, EventEmitter, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatStepperModule } from '@angular/material/stepper';
import { Router } from '@angular/router';
import { CharacterFormComponent } from '@app/components/character-form/character-form.component';
import { GameListComponent } from '@app/components/game-list/game-list.component';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { PopupDialogComponent } from '@app/components/popup-dialog/popup-dialog.component';
import { FIRST_TAB_INDEX, GAME_DELETED_MESSAGE, LAST_TAB_INDEX } from '@app/constants/game-page-constants';
import { AppMaterialModule } from '@app/modules/material.module';
import { GameDataFormService } from '@app/services/game-data-form-services/game-data-form.service';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { LobbyService } from '@app/services/lobby-services/lobby.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';

@Component({
  selector: 'app-game-page',
  templateUrl: './game-page.component.html',
  styleUrls: ['./game-page.component.scss'],
  imports: [GameListComponent, AppMaterialModule, HomeButtonComponent, MatStepperModule, CharacterFormComponent, NgClass],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})

export class GamePageComponent {
    reloadEvent = new EventEmitter<void>();
    currentTabIndex = FIRST_TAB_INDEX;
    readonly dialog = inject(MatDialog);
    readonly gameDataForm = inject(GameDataFormService);
    private readonly lobbyService = inject(LobbyService);
    private readonly _router = inject(Router);
    private readonly inGameService = inject(InGameService);
    private readonly socketService = inject(SocketClientService);
  
    isCurrentTabInit() {
        return this.currentTabIndex === FIRST_TAB_INDEX;
    }

    isCurrentTabLast() {
        return this.currentTabIndex === LAST_TAB_INDEX;
    }

    canProceedToNextTab() {
        const firstTabCondition = this.currentTabIndex === FIRST_TAB_INDEX;
        const secondTabCondition = this.currentTabIndex > FIRST_TAB_INDEX && this.gameDataForm.formInfo;
        return Boolean(this.gameDataForm.selectedGame) && (secondTabCondition || firstTabCondition);
    }

    onTabClick(event: StepperSelectionEvent) {
        this.currentTabIndex = event.selectedIndex;
    }

    async goToNextTab() {
        await this.checkGameAvailability();
        if (this.gameDataForm.selectedGame && this.currentTabIndex < LAST_TAB_INDEX) this.currentTabIndex += 1;
        else this.createAndNavigateToLobby();
    }

    async goToPreviousTab() {
        await this.checkGameAvailability();
        if (this.gameDataForm.selectedGame) this.currentTabIndex -= 1;
    }

    async checkGameAvailability() {
        const isGameValid = await this.gameDataForm.isGameAvailable();
        if (!isGameValid) {
            this.currentTabIndex = FIRST_TAB_INDEX;
            this.dialog.open(PopupDialogComponent, { data: GAME_DELETED_MESSAGE });
        }
    }

    async createAndNavigateToLobby() {
        const isGameValid = await this.gameDataForm.isGameAvailable();
        if (isGameValid && this.gameDataForm.formInfo) {
            this.lobbyService.createLobby(this.gameDataForm.formInfo).subscribe({
                next: (response) => {
                    this.inGameService.lobby = response;
                    this.inGameService.isLobbyLocked = response.isLocked;
                    this.inGameService.lobbyCode = response.code;
                    if (this.gameDataForm.formInfo) {
                        this.inGameService.selfPlayer = this.gameDataForm.formInfo;
                    }
                    this.socketService.send('createLobby', 
                        ({organisator : this.inGameService.selfPlayer, lobbyCode : this.inGameService.lobbyCode}));
                    this._router.navigate(['/lobby']);
                },
            })
        }
    }
}
