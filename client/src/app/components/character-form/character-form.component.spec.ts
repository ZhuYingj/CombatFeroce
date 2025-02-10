import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CharacterFormComponent } from './character-form.component';
import { GameDataFormService } from '@app/services/game-data-form.service';
import { GameService } from '@app/services/game-services/game.service';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

describe('CharacterFormComponent', () => {
    let component: CharacterFormComponent;
    let fixture: ComponentFixture<CharacterFormComponent>;
    let gameDataFormServiceSpy : jasmine.SpyObj<GameDataFormService>;
    let gameServiceSpy: jasmine.SpyObj<GameService>;
    let spySyncValues : jasmine.Spy;
    const DEFAULT_VALUE = 4;

    const setValidFormValues = () => {
        component.nameForm.controls['name'].setValue('test');
        component.nameForm.controls['bonusValue'].setValue('vie');
        component.nameForm.controls['dice6Value'].setValue('attaque');
        component.nameForm.controls['dice4Value'].setValue('defense');
        component.nameForm.controls['selectedAvatar'].setValue(0);
    };

    beforeEach(async () => {
        
        gameDataFormServiceSpy = jasmine.createSpyObj('GameDataFormService', ['clearSelectedGame', 'isGameAndFormValid','clearStoredData','isGameAvailable', 'deleteSelectedGame']);

        gameServiceSpy = jasmine.createSpyObj('GameService', ['getGameValidity', 'deleteGame']);

        await TestBed.configureTestingModule({
            imports: [CharacterFormComponent, BrowserAnimationsModule],
            providers: [
                { provide: GameDataFormService, useValue: gameDataFormServiceSpy },
                { provide: GameService, useValue: gameServiceSpy }, 
            ]
        }).compileComponents();
        
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(CharacterFormComponent);
        component = fixture.componentInstance;
        spySyncValues = spyOn<any>(component, 'syncDiceValues').and.callThrough();
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('name attribute should be the same as the input in the form', () => {
        component.nameForm.controls['name'].setValue('test');
        expect(component.nameForm.get('name')?.value).toBe(component.name);
    });

    it('should update selectedAvatar attribute when an avatar is selected', () => {
        const random = Math.floor(Math.random() * 12);
        component.selectAvatar(random);
        expect(component.selectedAvatar).toBe(random);
        expect(component.nameForm.get('selectedAvatar')?.value).toBe(random);
    });

    it('should set dice6Value to attaque when dice4Value is defense', () => {
        component.dice4Value = 'defense';
        component.syncDeValuesdice4();
        expect(spySyncValues).toHaveBeenCalled();
        expect(spySyncValues).toHaveBeenCalledWith('dice4Value', 'dice6Value');
        expect(component.dice6Value).toBe('attaque');
    });

    it('should set dice6Value to defense to attaque when dice4Value is attaque', () => {
        component.dice4Value = 'attaque';
        component.syncDeValuesdice4();
        expect(spySyncValues).toHaveBeenCalled();
        expect(spySyncValues).toHaveBeenCalledWith('dice4Value', 'dice6Value');
        expect(component.dice6Value).toBe('defense');
    });

    it('should set dice4Value to attaque when dice6Value is defense', () => {
        component.dice6Value = 'defense';
        component.syncDeValuesdice6();
        expect(spySyncValues).toHaveBeenCalled();
        expect(spySyncValues).toHaveBeenCalledWith('dice6Value', 'dice4Value');
        expect(component.dice4Value).toBe('attaque');
    });

    it('should set dice4Value to defense when dice6Value is attaque', () => {
        component.dice6Value = 'attaque';
        component.syncDeValuesdice6();
        expect(spySyncValues).toHaveBeenCalled();
        expect(spySyncValues).toHaveBeenCalledWith('dice6Value','dice4Value');
        expect(component.dice4Value).toBe('defense');
    });

    it('when bonusValue is vie, rapidite should be 4 and vie 6', () => {
        component.nameForm.controls['bonusValue'].setValue('vie');
        component.attributeChange(); 
        expect(component.vie).toBe(DEFAULT_VALUE + 2); 
        expect(component.rapidite).toBe(DEFAULT_VALUE); 
    });
    
    it('when bonusValue is rapidite, rapidite should be 6 and vie 4', () => { 
        component.nameForm.controls['bonusValue'].setValue('rapidite');
        component.attributeChange(); 
        expect(component.rapidite).toBe(DEFAULT_VALUE + 2);
        expect(component.vie).toBe(DEFAULT_VALUE); 
    });

    it('should not call updateGameDataForm if form is invalid',  async () => {
        const spy = spyOn<any>(component, 'updateGameDataForm').and.callThrough();
        component.nameForm.controls['name'].setValue('');
        component.nameForm.controls['bonusValue'].setValue('vie');
        component.nameForm.controls['dice6Value'].setValue('attaque');
        component.nameForm.controls['dice4Value'].setValue('defense');
        component.nameForm.controls['selectedAvatar'].setValue(null); 

        await fixture.whenStable();
        expect(component.nameForm.valid).toBe(false);
        expect(spy).not.toHaveBeenCalled();
    });

    it('should call updateGameDataForm when form status changes to valid', async () => {
        const spy = spyOn<any>(component, 'updateGameDataForm').and.callThrough();
        setValidFormValues();
        component.attributeChange();
    
        await fixture.whenStable();
        expect(spy).toHaveBeenCalled();
    });

    it('when form is valid, the gameDataFormService and the form should have the same player information',  async () => {
        setValidFormValues();
        component.attributeChange();
        component.selectAvatar(0);
        await fixture.whenStable();
        const formPlayer = {
            name: component.name,
            imageAvatarUrl:'assets/avatar1.jpg',
            stats: {
                vie: component.vie,
                rapidite: component.rapidite,
                attaque: component.attaque,
                defense: component.defense,
            },
            dice4Value: component.nameForm.get('dice4Value')?.value || '',
            dice6Value: component.nameForm.get('dice6Value')?.value || '',
        }
        expect(gameDataFormServiceSpy.formInfo).toEqual(formPlayer);
    });
});