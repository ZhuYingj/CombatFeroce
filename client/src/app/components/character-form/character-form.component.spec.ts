import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { SocketTestHelper } from '@app/classes/socket-test-helper';
import { GameDataFormService } from '@app/services/game-data-form-services/game-data-form.service';
import { GameService } from '@app/services/game-services/game.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { ADDED_STAT_VALUE, DEFAULT_VALUE, FORM_PLAYER_MOCK, NB_AVATAR } from '@common/constants/form-player-constants';
import { BonusValue, DiceValue } from '@common/enums/form-player-enum';
import { Socket } from 'socket.io-client';
import { CharacterFormComponent } from './character-form.component';
/* eslint-disable @typescript-eslint/no-explicit-any */ // Pour les methodes privées
  
describe('CharacterFormComponent', () => {
    let component: CharacterFormComponent;
    let fixture: ComponentFixture<CharacterFormComponent>;
    let gameDataFormServiceSpy: jasmine.SpyObj<GameDataFormService>;
    let socketServiceSpy: jasmine.SpyObj<SocketClientService>;
    let gameServiceSpy: jasmine.SpyObj<GameService>;
    let spySyncValues: jasmine.Spy;
    let socketHelper: SocketTestHelper;

    const setValidFormValues = () => {
        component.nameForm.controls['name'].setValue('test');
        component.nameForm.controls['bonusValue'].setValue('health');
        component.attributeChange();
        component.nameForm.controls['dice6Value'].setValue(DiceValue.ATTACK);
        component.syncValuesDice6();
        component.nameForm.controls['selectedAvatar'].setValue(0);
        component.selectAvatar(0);
    };

    beforeEach(async () => {
        gameDataFormServiceSpy = jasmine.createSpyObj('GameDataFormService', [
            'isGameAndFormValid',
            'clearStoredData',
            'isGameAvailable',
            'deleteSelectedGame',
        ]);

        socketServiceSpy = jasmine.createSpyObj('SocketClientService', [
            'isSocketAlive',
            'connect',
            'disconnect',
            'on',
            'send',
            'getSocket',
            'off'
        ]);

        socketHelper = new SocketTestHelper();
        socketServiceSpy.socket = socketHelper as unknown as Socket;
        
        gameServiceSpy = jasmine.createSpyObj('GameService', ['getGameValidity', 'deleteGame']);

        await TestBed.configureTestingModule({
            imports: [CharacterFormComponent, BrowserAnimationsModule],
            providers: [
                { provide: GameDataFormService, useValue: gameDataFormServiceSpy },
                { provide: GameService, useValue: gameServiceSpy },
                { provide: SocketClientService, useValue: socketServiceSpy },
            ],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(CharacterFormComponent);
        component = fixture.componentInstance;
        spySyncValues = spyOn<any>(component, 'syncDiceValues').and.callThrough();
        fixture.detectChanges();
    });

    it('should create', () => {
        fixture.detectChanges();
        expect(component).toBeTruthy();
    });    

    it('should update selectedAvatar attribute when an avatar is selected and socket sends', () => {
        const random = Math.floor(Math.random() * NB_AVATAR);
        component.inGameService.isJoinLobbyPage = true;
        component.selectAvatar(random);
        expect(component.selectedAvatar).toBe(random);
        expect(socketServiceSpy.send).toHaveBeenCalled();
        expect(component.nameForm.get('selectedAvatar')?.value).toBe(random);
    });

    it('should set dice6Value to attaque when dice4Value is defense', () => {
        component.nameForm.controls['dice4Value'].setValue(DiceValue.DEFENSE);
        component.syncValuesDice4();
        expect(spySyncValues).toHaveBeenCalledWith('dice4Value', 'dice6Value');
        expect(component.nameForm.controls['dice6Value'].value).toBe(DiceValue.ATTACK);
    });

    it('should set dice6Value to defense to attaque when dice4Value is attaque', () => {
        component.nameForm.controls['dice4Value'].setValue(DiceValue.ATTACK);
        component.syncValuesDice4();
        expect(spySyncValues).toHaveBeenCalledWith('dice4Value', 'dice6Value');
        expect(component.nameForm.controls['dice6Value'].value).toBe(DiceValue.DEFENSE);
    });

    it('should set dice4Value to attaque when dice6Value is defense', () => {
        component.nameForm.controls['dice6Value'].setValue(DiceValue.DEFENSE);
        component.syncValuesDice6();
        expect(spySyncValues).toHaveBeenCalledWith('dice6Value', 'dice4Value');
        expect(component.nameForm.controls['dice4Value'].value).toBe(DiceValue.ATTACK);
    });

    it('should set dice4Value to defense when dice6Value is attaque', () => {
        component.nameForm.controls['dice6Value'].setValue(DiceValue.ATTACK);
        component.syncValuesDice6();
        expect(spySyncValues).toHaveBeenCalledWith('dice6Value', 'dice4Value');
        expect(component.nameForm.controls['dice4Value'].value).toBe(DiceValue.DEFENSE);
    });

    it('when bonusValue is vie, rapidite should be 4 and vie 6', () => {
        component.nameForm.controls['bonusValue'].setValue(BonusValue.HP);
        component.attributeChange();
        expect(component.health).toBe(DEFAULT_VALUE + ADDED_STAT_VALUE);
        expect(component.speed).toBe(DEFAULT_VALUE);
    });

    it('when bonusValue is rapidite, rapidite should be 6 and vie 4', () => {
        component.nameForm.controls['bonusValue'].setValue(BonusValue.SPEED);
        component.attributeChange();
        expect(component.speed).toBe(DEFAULT_VALUE + ADDED_STAT_VALUE);
        expect(component.health).toBe(DEFAULT_VALUE);
    });

    it('should not call updateGameDataForm if form is invalid', fakeAsync(() => {
        const spy = spyOn<any>(component, 'updateGameDataForm').and.callThrough();
        component.nameForm.controls['name'].setValue('');
        component.nameForm.controls['bonusValue'].setValue(BonusValue.HP);
        component.nameForm.controls['dice6Value'].setValue(DiceValue.ATTACK);
        component.nameForm.controls['dice4Value'].setValue(DiceValue.DEFENSE);
        component.nameForm.controls['selectedAvatar'].setValue(null);
        tick();
        expect(spy).not.toHaveBeenCalled();
        expect(component.nameForm.valid).toBe(false);
    }));

    it('should call updateGameDataForm when form status changes to valid', fakeAsync(() => {
        const spy = spyOn<any>(component, 'updateGameDataForm').and.callThrough();
        setValidFormValues();
        tick();
        expect(spy).toHaveBeenCalled();
    }));

    it('should synchronize gameDataFormService with form data when form is valid', fakeAsync(() => {
        setValidFormValues();
        tick();
        expect(gameDataFormServiceSpy.formInfo).toEqual(FORM_PLAYER_MOCK);
    }));

    it('should unsubscribe from socket events when component is destroyed', () => {
        socketServiceSpy.isSocketAlive.and.returnValue(true);
        component.ngOnDestroy();
        expect(socketServiceSpy.isSocketAlive).toHaveBeenCalled();
        expect(component['socketService'].off).toHaveBeenCalledWith('updatePlayerList');
        expect(component['socketService'].off).toHaveBeenCalledWith('virtualPlayerAdded');
    });

    it('should handle avatarListUpdated event with a list of used avatar from the server and with a selected avatar', fakeAsync(() => {
        component.selectAvatar(1);
        const mockUsedAvatar = [1,2,3];
        const mockUsedAvatarAfterFilter = [2,3];
        component.inGameService.isJoinLobbyPage = true;
        socketServiceSpy.on.and.callFake((event: string, action: (usedAvatars: any) => void) => {
            if (event === 'avatarListUpdated') 
                action(mockUsedAvatar);
        });
        component.ngOnInit();
        expect(component.inGameService.usedAvatars).toEqual(mockUsedAvatarAfterFilter);
    }));
    
    it('should handle virtualPlayerAdded event with a list of used avatar from the server and with a selected avatar', () => {
        component.selectAvatar(1);
        const mockUsedAvatar = [1,2,3];
        const mockUsedAvatarAfterFilter = [2,3];
        component.inGameService.isJoinLobbyPage = true;
        socketServiceSpy.on.and.callFake((event: string, action: (usedAvatars: any) => void) => {
            if (event === 'virtualPlayerAdded') 
                action(mockUsedAvatar);
        });
        component.ngOnInit();
        expect(component.inGameService.usedAvatars).toEqual(mockUsedAvatarAfterFilter);
    });

    it('should handle virtualPlayerAdded event with a list of used avatar from the server with no selected avatar', () => {
        setValidFormValues();
        const mockUsedAvatar = [1,2,3];
        component.selectedAvatar = 3;
        component.inGameService.isJoinLobbyPage = true;
        socketServiceSpy.on.and.callFake((event: string, action: (usedAvatars: any) => void) => {
            if (event === 'virtualPlayerAdded') {
                action(mockUsedAvatar);
            }
        });
        component.ngOnInit();
        socketHelper.peerSideEmit("virtualPlayerAdded", mockUsedAvatar);
        expect(component.inGameService.usedAvatars).toEqual(mockUsedAvatar);
    });
});
