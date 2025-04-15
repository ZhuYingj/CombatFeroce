import { STEPPER_GLOBAL_OPTIONS } from '@angular/cdk/stepper';
import { NgClass } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, EventEmitter, inject, OnDestroy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatStepperModule } from '@angular/material/stepper';
import { Router } from '@angular/router';
import { CharacterFormComponent } from '@app/components/character-form/character-form.component';
import { GameListComponent } from '@app/components/game-list/game-list.component';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { PopupDialogComponent } from '@app/components/popup-dialog/popup-dialog.component';
import { FIRST_TAB_INDEX, GAME_DELETED_MESSAGE, SECOND_TAB_INDEX } from '@app/constants/game-page-constants';
import { AppMaterialModule } from '@app/modules/material.module';
import { GameDataFormService } from '@app/services/game-data-form-services/game-data-form.service';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { LobbyService } from '@app/services/lobby-services/lobby.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { AVATARS } from '@common/constants/form-player-constants';
import { SocketEvents } from '@common/enums/socket-event';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-game-page',
    templateUrl: './game-page.component.html',
    styleUrls: ['./game-page.component.scss'],
    imports: [GameListComponent, AppMaterialModule, HomeButtonComponent, MatStepperModule, CharacterFormComponent, NgClass],
    providers: [
        {
            provide: STEPPER_GLOBAL_OPTIONS,
            useValue: { displayDefaultIndicatorType: false },
        },
    ],
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class GamePageComponent implements OnDestroy {
    reloadEvent = new EventEmitter<void>();
    currentTabIndex = FIRST_TAB_INDEX;
    gameDataForm = inject(GameDataFormService);
    private createLobbySubscription: Subscription;
    private dialog = inject(MatDialog);
    private lobbyService = inject(LobbyService);
    private router = inject(Router);
    private inGameService = inject(InGameService);
    private socketService = inject(SocketClientService);

    isCurrentTabInit() {
        return this.currentTabIndex === FIRST_TAB_INDEX;
    }

    isCurrentTabLast() {
        return this.currentTabIndex === SECOND_TAB_INDEX;
    }

    canProceedToNextTab() {
        const firstTabCondition = this.currentTabIndex === FIRST_TAB_INDEX;
        const secondTabCondition = this.currentTabIndex === SECOND_TAB_INDEX && this.gameDataForm.formInfo;
        return Boolean(this.gameDataForm.selectedGame) && (secondTabCondition || firstTabCondition);
    }

    async goToNextTab() {
        await this.checkGameAvailability();
        if (this.gameDataForm.selectedGame && this.currentTabIndex < SECOND_TAB_INDEX) this.currentTabIndex++;
        else this.createAndNavigateToLobby();
    }

    async goToPreviousTab() {
        await this.checkGameAvailability();
        if (this.gameDataForm.selectedGame) this.currentTabIndex--;
    }

    ngOnDestroy() {
        this.createLobbySubscription?.unsubscribe();
    }

    private async checkGameAvailability() {
        const isGameValid = await this.gameDataForm.isGameAvailable();
        if (!isGameValid) {
            this.currentTabIndex = FIRST_TAB_INDEX;
            this.dialog.open(PopupDialogComponent, { data: GAME_DELETED_MESSAGE });
        }
    }

    private async createAndNavigateToLobby() {
        const isGameValid = await this.gameDataForm.isGameAvailable();
        if (isGameValid && this.gameDataForm.formInfo && this.gameDataForm.selectedGame) {
            this.createLobbySubscription = this.lobbyService.createLobby(this.gameDataForm.formInfo, this.gameDataForm.selectedGame).subscribe({
                next: (response) => {
                    this.inGameService.lobby = response;
                    if (this.gameDataForm.formInfo) {
                        this.inGameService.selfPlayer = this.gameDataForm.formInfo;
                        const avatarIndex = AVATARS.indexOf(this.inGameService.selfPlayer.imageAvatarUrl);
                        if (avatarIndex !== -1) this.inGameService.usedAvatars.push(avatarIndex);
                    }
                    this.socketService.send(SocketEvents.CreateLobby, {
                        organisator: this.inGameService.selfPlayer,
                        lobbyCode: this.inGameService.lobby.code,
                    });
                    this.router.navigate(['/lobby']);
                },
            });
        }
    }
}
