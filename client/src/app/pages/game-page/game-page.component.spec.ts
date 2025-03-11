/* eslint-disable max-classes-per-file */ // À cause des mocks, on enleve cette contrainte
import { StepperSelectionEvent } from '@angular/cdk/stepper';
import { provideHttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { provideRouter, Router, Routes } from '@angular/router';
import { CharacterFormComponent } from '@app/components/character-form/character-form.component';
import { GameListComponent } from '@app/components/game-list/game-list.component';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { PopupDialogComponent } from '@app/components/popup-dialog/popup-dialog.component';
import { SECOND_TAB_INDEX } from '@app/constants/game-page-constants';
import { GameDataFormService } from '@app/services/game-data-form-services/game-data-form.service';
import { FORM_PLAYER_MOCK } from '@common/constants/form-player-constants';
import { GameMode } from '@common/enums/game-mode';
import { MapSize } from '@common/enums/map-size';
import { Game } from '@common/interfaces/game';
import { GamePageComponent } from './game-page.component';
import SpyObj = jasmine.SpyObj;
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { LobbyService } from '@app/services/lobby-services/lobby.service';
import { of } from 'rxjs';
import { Lobby } from '@common/interfaces/lobby';

const routes: Routes = [];

@Component({
    selector: 'app-game-list',
    template: '',
    standalone: true,
})
export class MockGameListComponent {}

@Component({
    selector: 'app-home-button',
    template: '',
    standalone: true,
})
export class MockHomeButtonComponent {}

@Component({
    selector: 'app-character-form',
    template: '',
    standalone: true,
})
export class MockCharacterFormComponent {}

describe('GamePageComponent', () => {
    let component: GamePageComponent;
    let fixture: ComponentFixture<GamePageComponent>;
    let gameDataFormSpy: SpyObj<GameDataFormService>;
    let socketServiceSpy: SpyObj<SocketClientService>;
    let lobbyServiceSpy: SpyObj<LobbyService>;
    let routerSpy: SpyObj<Router>;

    const mockGame: Game = {
        id: '1',
        name: 'testGame',
        size: MapSize.SMALL,
        mode: GameMode.CLASSIC,
        description: 'test',
        imageUrl: '',
        lastModified: new Date(),
        isVisible: true,
        nStartPoints: 0,
        map: [],
    };

    const mockLobby: Lobby = {
        code: '0000',
        players: [FORM_PLAYER_MOCK],
        isLocked: false,
        host: FORM_PLAYER_MOCK.name,
        game: mockGame,
    };

    beforeEach(async () => {
        gameDataFormSpy = jasmine.createSpyObj('GameDataFormService', ['isGameAvailable']);
        routerSpy = jasmine.createSpyObj('Router', ['navigate']);
        lobbyServiceSpy = jasmine.createSpyObj('LobbyService', ['createLobby']);
        socketServiceSpy = jasmine.createSpyObj('SocketClientService', ['emit', 'send']);
        socketServiceSpy.send.and.callFake(() => {});

        await TestBed.configureTestingModule({
            imports: [GamePageComponent, BrowserAnimationsModule],
            providers: [
                { provide: GameDataFormService, useValue: gameDataFormSpy },
                { provide: Router, useValue: routerSpy },
                { provide: LobbyService, useValue: lobbyServiceSpy },
                { provide: SocketClientService, useValue: socketServiceSpy },

                provideHttpClient(),
                provideRouter(routes),
            ],
        }).compileComponents();
    });

    beforeEach(() => {
        TestBed.overrideComponent(GamePageComponent, {
            add: { imports: [MockHomeButtonComponent, MockGameListComponent, MockCharacterFormComponent] },
            remove: { imports: [HomeButtonComponent, GameListComponent, CharacterFormComponent] },
        });
        fixture = TestBed.createComponent(GamePageComponent);
        component = fixture.debugElement.componentInstance;
        fixture.autoDetectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should increment tab index by one when goToNextTab is called', fakeAsync(() => {
        gameDataFormSpy.selectedGame = mockGame;
        gameDataFormSpy.isGameAvailable.and.returnValue(Promise.resolve(true));
        component.goToNextTab();
        tick();
        expect(component.currentTabIndex).toBe(1);
    }));

    it('should decrease tab index when goToPreviousTab is called', fakeAsync(() => {
        gameDataFormSpy.selectedGame = mockGame;
        gameDataFormSpy.isGameAvailable.and.returnValue(Promise.resolve(true));
        component.currentTabIndex = 1;
        component.goToPreviousTab();
        tick();
        expect(component.currentTabIndex).toBe(0);
    }));

    it('should open the dialog and reset tab index if game is unavailable', fakeAsync(() => {
        spyOn(component.dialog, 'open');
        gameDataFormSpy.isGameAvailable.and.returnValue(Promise.resolve(false));
        component.currentTabIndex = 2;
        component.checkGameAvailability();
        tick();
        expect(component.currentTabIndex).toBe(0);
        expect(component.dialog.open).toHaveBeenCalledWith(PopupDialogComponent, { data: 'Le jeu sélectionné a été supprimé ou caché' });
    }));

    it('should navigate to lobby and save game and form if they are valid', fakeAsync(() => {
        gameDataFormSpy.formInfo = FORM_PLAYER_MOCK;
        gameDataFormSpy.selectedGame = mockGame;
        gameDataFormSpy.isGameAvailable.and.returnValue(Promise.resolve(true));
        lobbyServiceSpy.createLobby.and.returnValue(of(mockLobby));
        component.createAndNavigateToLobby();
        tick();
        expect(socketServiceSpy.send).toHaveBeenCalled();
        expect(routerSpy.navigate).toHaveBeenCalledWith(['/lobby']);
    }));

    it('should not navigate if game or form is invalid', fakeAsync(() => {
        gameDataFormSpy.isGameAvailable.and.returnValue(Promise.resolve(false));
        component.createAndNavigateToLobby();
        tick();
        expect(routerSpy.navigate).not.toHaveBeenCalled();
    }));

    it('should disable "Suivant" button if no game is selected', () => {
        gameDataFormSpy.selectedGame = null;
        fixture.detectChanges();
        const nextButton = fixture.debugElement.query(By.css('.next')).nativeElement;
        expect(nextButton.disabled).toBeTrue();
        expect(component.canProceedToNextTab()).toBeFalse();
    });

    it('should enable "Suivant" button the form is valid but a game is not selected', () => {
        gameDataFormSpy.selectedGame = null;
        gameDataFormSpy.formInfo = FORM_PLAYER_MOCK;
        component.currentTabIndex = SECOND_TAB_INDEX;
        fixture.detectChanges();
        const nextButton = fixture.debugElement.query(By.css('.next')).nativeElement;
        expect(nextButton.disabled).toBeTrue();
        expect(component.canProceedToNextTab()).toBeFalse();
    });

    it('should enable "Suivant" button if a game is selected and the form is valid', () => {
        gameDataFormSpy.selectedGame = mockGame;
        gameDataFormSpy.formInfo = FORM_PLAYER_MOCK;
        fixture.detectChanges();
        const nextButton = fixture.debugElement.query(By.css('.next')).nativeElement;
        expect(nextButton.disabled).toBeFalse();
        expect(component.canProceedToNextTab()).toBeTrue();
    });

    it('should call checkGameAvailability() when a tab is changed', () => {
        spyOn(component, 'checkGameAvailability');
        const nextButton = fixture.debugElement.query(By.css('.next'));
        nextButton.triggerEventHandler('click', null);
        expect(component.checkGameAvailability).toHaveBeenCalled();
    });

    it('should onTabClick should update currentTabIndex when a step is clicked', () => {
        const mockEvent = { selectedIndex:  SECOND_TAB_INDEX} as StepperSelectionEvent;
        spyOn(component, 'onTabClick').and.callThrough();
        component.onTabClick(mockEvent);
        expect(component.onTabClick).toHaveBeenCalledWith(mockEvent);
        expect(component.currentTabIndex).toEqual(SECOND_TAB_INDEX);
    });
});
