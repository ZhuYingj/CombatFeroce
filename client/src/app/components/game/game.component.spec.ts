import { DebugElement } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { GameDataFormService } from '@app/services/game-data-form-services/game-data-form.service';
import { GameService } from '@app/services/game-services/game.service';
import { GameMode } from '@common/enums/game-mode';
import { MapSize } from '@common/enums/map-size';
import { Game } from '@common/interfaces/game';
import { of, throwError } from 'rxjs';
import { GameComponent } from './game.component';
import SpyObj = jasmine.SpyObj;

describe('GameComponent', () => {
    let component: GameComponent;
    let fixture: ComponentFixture<GameComponent>;
    let gameServiceSpy: SpyObj<GameService>;
    let gameDataFormSpy: SpyObj<GameDataFormService>;
    let gameButton: DebugElement;
    let visibilityButton: DebugElement;
    const mockErrorMessage = 'Erreur';
    const testGame: Game = {
        id: '1',
        name: 'testGame',
        size: MapSize.Small,
        mode: GameMode.Classic,
        description: 'test',
        imageUrl: '',
        lastModified: new Date(),
        isVisible: true,
        nStartPoints: 0,
        map: [],
    };

    beforeEach(async () => {
        gameServiceSpy = jasmine.createSpyObj('GameService', ['getGameById', 'updateGameVisibilityById']);
        gameDataFormSpy = jasmine.createSpyObj('GameDataForm', ['']);
        gameServiceSpy.getGameById.and.returnValue(of(testGame));
        gameServiceSpy.updateGameVisibilityById.and.returnValue(of(undefined));
        await TestBed.configureTestingModule({
            imports: [GameComponent],
            providers: [
                { provide: GameService, useValue: gameServiceSpy },
                { provide: GameDataFormService, useValue: gameDataFormSpy },
            ],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(GameComponent);
        component = fixture.componentInstance;
        component.game = { ...testGame };
        gameButton = fixture.debugElement.query(By.css('.game'));
        visibilityButton = fixture.debugElement.query(By.css('.visibility-button'));
        fixture.autoDetectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should updateMapPreview when game is loaded', () => {
        /* eslint-disable-next-line @typescript-eslint/no-explicit-any */ // Pour les methodes privées
        spyOn<any>(component, 'updateMapPreview');
        component.ngOnInit();
        expect(component['updateMapPreview']).toHaveBeenCalled();
    });

    it('should throw an error when updateMapPreview fails', () => {
        spyOn(component['dialog'], 'open');
        gameServiceSpy.getGameById.and.returnValue(throwError(() => ({ error: { message: mockErrorMessage } })));
        component['updateMapPreview']();
        expect(component['dialog'].open).toHaveBeenCalled();
    });

    it('should update GameDataForm.selectedGame when game-content is clicked', () => {
        gameButton.triggerEventHandler('click', null);
        fixture.detectChanges();
        expect(gameDataFormSpy.selectedGame).toEqual(testGame);
    });

    it('should call toggleVisibility and GameService.updateGameVisibilityById() when visibility-icon is clicked', () => {
        // eslint-disable-next-line @typescript-eslint/no-empty-function
        const fakeEvent = { stopPropagation: () => {} };
        spyOn(fakeEvent, 'stopPropagation');
        spyOn(component, 'toggleVisibility').and.callThrough();
        const updatedIsVisible = !component.game.isVisible;
        visibilityButton.triggerEventHandler('click', fakeEvent);
        expect(component.toggleVisibility).toHaveBeenCalled();
        expect(fakeEvent.stopPropagation).toHaveBeenCalled();
        expect(gameServiceSpy.updateGameVisibilityById).toHaveBeenCalledWith(component.game.id, { isVisible: updatedIsVisible });
    });

    it('should throw an error when toggleVisibility fails', () => {
        spyOn(component['dialog'], 'open');
        gameServiceSpy.updateGameVisibilityById.and.returnValue(throwError(() => ({ error: { message: mockErrorMessage } })));
        component.toggleVisibility();
        expect(component['dialog'].open).toHaveBeenCalled();
    });

    it('should display mat-icon as visibility_off when game.isVisible is false', () => {
        component.game.isVisible = false;
        fixture.detectChanges();
        const iconElement = visibilityButton.nativeElement;
        expect(iconElement.textContent.trim()).toBe('visibility_off');
    });

    it('should display mat-icon as visibility when game.isVisible is true', () => {
        component.game.isVisible = true;
        fixture.detectChanges();
        const iconElement = visibilityButton.nativeElement;
        expect(iconElement.textContent.trim()).toBe('visibility');
    });
});
