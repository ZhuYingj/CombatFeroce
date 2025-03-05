/* eslint-disable max-classes-per-file */ // À cause des mocks, on enleve cette contrainte
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { GamePageComponent } from '@app/pages/game-page/game-page.component';
import { provideRouter, Router, Routes } from '@angular/router';
import { Game } from '@common/game';
import { FormPlayer } from '@app/interfaces/form-player';
import SpyObj = jasmine.SpyObj;
import { provideHttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { GameListComponent } from '@app/components/game-list/game-list.component';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { CharacterFormComponent } from '@app/components/character-form/character-form.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { PopupDialogComponent } from '@app/components/popup-dialog/popup-dialog.component';
import { By } from '@angular/platform-browser';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { GameDataFormService } from '@app/services/game-data-form-services/game-data-form.service';
import { FORM_PLAYER } from '@app/constants/form-player-test';
import { GameMode } from '@common/game-mode';
import { SECOND_TAB_INDEX } from '@app/constants/game-page-constants';
import { ADDED_STAT_VALUE, DEFAULT_VALUE } from '@app/constants/form-player-constants';
import { DiceValue } from '@app/enums/form-player-enum';
import { MapSize } from '@common/map-size';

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
    let inGameServiceSpy: SpyObj<InGameService>;
    let gameDataFormSpy: SpyObj<GameDataFormService>;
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
    const mockCharacterForm: FormPlayer = {
        name: 'testForm',
        imageAvatarUrl: 'test',
        stats: {
            health: DEFAULT_VALUE,
            speed: DEFAULT_VALUE + ADDED_STAT_VALUE,
            attack: DEFAULT_VALUE,
            defense: DEFAULT_VALUE,
        },
        dice4Value: DiceValue.ATTACK,
        dice6Value: DiceValue.DEFENSE,
    };

    beforeEach(async () => {
        gameDataFormSpy = jasmine.createSpyObj('GameDataFormService', ['isGameAvailable', 'isGameAndFormValid'], {
            formInfo: FORM_PLAYER,
        });

        gameDataFormSpy.isGameAndFormValid.and.returnValue(true);
        inGameServiceSpy = jasmine.createSpyObj('InGameService', ['addPlayerToGame'], {
            selectedGame: mockGame,
        });
        routerSpy = jasmine.createSpyObj('Router', ['navigate']);

        await TestBed.configureTestingModule({
            imports: [GamePageComponent, BrowserAnimationsModule],
            providers: [
                { provide: GameDataFormService, useValue: gameDataFormSpy },
                { provide: InGameService, useValue: inGameServiceSpy },
                { provide: Router, useValue: routerSpy },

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
        gameDataFormSpy.isGameAvailable.and.returnValue(Promise.resolve(true));
        gameDataFormSpy.isGameAndFormValid.and.returnValue(true);
        component.navigateToLobby();
        tick();
        expect(inGameServiceSpy.addPlayerToGame).toHaveBeenCalledWith(FORM_PLAYER);
        expect(routerSpy.navigate).toHaveBeenCalledWith(['/lobby']);
    }));

    it('should not navigate if game or form is invalid', fakeAsync(() => {
        gameDataFormSpy.isGameAvailable.and.returnValue(Promise.resolve(true));
        gameDataFormSpy.isGameAndFormValid.and.returnValue(false);
        component.navigateToLobby();
        tick();
        expect(inGameServiceSpy.addPlayerToGame).not.toHaveBeenCalled();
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
        gameDataFormSpy.formInfo = FORM_PLAYER;
        component.currentTabIndex = SECOND_TAB_INDEX;
        fixture.detectChanges();
        const nextButton = fixture.debugElement.query(By.css('.next')).nativeElement;
        expect(nextButton.disabled).toBeTrue();
        expect(component.canProceedToNextTab()).toBeFalse();
    });

    it('should enable "Suivant" button if a game is selected and the form is valid', () => {
        gameDataFormSpy.selectedGame = mockGame;
        gameDataFormSpy.formInfo = FORM_PLAYER;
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
});
