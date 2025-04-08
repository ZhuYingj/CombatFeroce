import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { GameDataFormService } from '@app/services/game-data-form-services/game-data-form.service';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { ADDED_STAT_VALUE, DEFAULT_VALUE, FORM_PLAYER_MOCK, NB_AVATAR } from '@common/constants/form-player-constants';
import { BonusValue, DiceValue } from '@common/enums/form-player-enum';
import { CharacterFormComponent } from './character-form.component';

/* eslint-disable @typescript-eslint/no-explicit-any */ // Pour les methodes privées
/* eslint-disable @typescript-eslint/no-magic-numbers */ // Pour les index et tests
describe('CharacterFormComponent', () => {
    let component: CharacterFormComponent;
    let fixture: ComponentFixture<CharacterFormComponent>;
    let gameDataFormServiceSpy: jasmine.SpyObj<GameDataFormService>;
    let socketServiceSpy: jasmine.SpyObj<SocketClientService>;
    let inGameServiceSpy: jasmine.SpyObj<InGameService>;

    const setValidFormValues = () => {
        component.nameForm.controls['name'].setValue('test');
        component.nameForm.controls['bonusValue'].setValue('health');
        component.attributeChange();
        component.dice6Value = DiceValue.Attack;
        component.syncDiceValues();
        component.nameForm.controls['selectedAvatar'].setValue(0);
        component.selectAvatar(0);
    };

    const mockUsedAvatar = [1, 2, 3];

    beforeEach(async () => {
        gameDataFormServiceSpy = jasmine.createSpyObj('GameDataFormService', [
            'isGameAndFormValid',
            'clearStoredData',
            'isGameAvailable',
            'deleteSelectedGame',
        ]);

        socketServiceSpy = jasmine.createSpyObj('SocketClientService', ['isSocketAlive', 'connect', 'disconnect', 'on', 'send', 'getSocket', 'off']);
        inGameServiceSpy = jasmine.createSpyObj('InGameService', ['']);
        inGameServiceSpy.usedAvatars = [];
        gameDataFormServiceSpy.formInfo = {
            ...FORM_PLAYER_MOCK,
            stats: { ...FORM_PLAYER_MOCK.stats },
        };
        await TestBed.configureTestingModule({
            imports: [CharacterFormComponent, BrowserAnimationsModule],
            providers: [
                { provide: GameDataFormService, useValue: gameDataFormServiceSpy },
                { provide: InGameService, useValue: inGameServiceSpy },
                { provide: SocketClientService, useValue: socketServiceSpy },
            ],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(CharacterFormComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        fixture.detectChanges();
        expect(component).toBeTruthy();
    });

    it('should update selectedAvatar attribute when an avatar is selected and socket sends', () => {
        const random = Math.floor(Math.random() * NB_AVATAR);
        inGameServiceSpy.isJoinLobbyPage = true;
        component.selectAvatar(random);
        expect(component.selectedAvatar).toBe(random);
        expect(socketServiceSpy.send).toHaveBeenCalled();
        expect(component.nameForm.get('selectedAvatar')?.value).toBe(random);
    });

    it('should set dice6Value to defense to attaque when dice4Value is attack', () => {
        component.dice6Value = DiceValue.Attack;
        component.dice4Value = DiceValue.Defense;
        component.syncDiceValues();
        expect(gameDataFormServiceSpy.formInfo?.dice6Value).toBe(DiceValue.Defense);
    });

    it('should set dice4Value to defense when dice6Value is attack', () => {
        component.dice6Value = DiceValue.Attack;
        component.dice4Value = DiceValue.Defense;
        component.syncDiceValues();
        expect(gameDataFormServiceSpy.formInfo?.dice4Value).toBe(DiceValue.Attack);
    });

    it('when bonusValue is vie, rapidite should be 4 and vie 6', () => {
        component.nameForm.controls['bonusValue'].setValue(BonusValue.Hp);
        component.attributeChange();
        expect(component.health).toBe(DEFAULT_VALUE + ADDED_STAT_VALUE);
        expect(component.speed).toBe(DEFAULT_VALUE);
    });

    it('when bonusValue is rapidite, rapidite should be 6 and vie 4', () => {
        component.nameForm.controls['bonusValue'].setValue(BonusValue.Speed);
        component.attributeChange();
        expect(component.speed).toBe(DEFAULT_VALUE + ADDED_STAT_VALUE);
        expect(component.health).toBe(DEFAULT_VALUE);
    });

    it('should not call updateGameDataForm if form is invalid', fakeAsync(() => {
        const spy = spyOn<any>(component, 'updateGameDataForm').and.callThrough();
        component.nameForm.controls['name'].setValue('');
        component.nameForm.controls['bonusValue'].setValue(BonusValue.Hp);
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

    it('should unsubscribe from socket events when component is destroyed', () => {
        socketServiceSpy.isSocketAlive.and.returnValue(true);
        component.ngOnDestroy();
        expect(socketServiceSpy.isSocketAlive).toHaveBeenCalled();
        expect(component['socketService'].off).toHaveBeenCalledWith('updatePlayerList');
        expect(component['socketService'].off).toHaveBeenCalledWith('virtualPlayerAdded');
    });

    it('should handle avatarListUpdated event with a list of used avatar from the server and with a selected avatar', fakeAsync(() => {
        component.selectAvatar(1);
        inGameServiceSpy.usedAvatars = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
        const mockUsedAvatarAfterFilter = [2, 3];
        inGameServiceSpy.isJoinLobbyPage = true;
        socketServiceSpy.on.and.callFake((event: string, action: (usedAvatars: any) => void) => {
            if (event === 'avatarListUpdated') action(mockUsedAvatar);
        });
        component.ngOnInit();
        expect(inGameServiceSpy.usedAvatars).toEqual(mockUsedAvatarAfterFilter);
    }));

    it('should try to select a default avatar on init in join lobby page', fakeAsync(() => {
        const mockUsedAvatar = [1, 3];
        inGameServiceSpy.isJoinLobbyPage = true;
        component.selectedAvatar = null;
        component['hasSelectedDefaultAvatar'] = false;
        socketServiceSpy.on.and.callFake((event: string, action: (usedAvatars: any) => void) => {
            if (event === 'avatarListUpdated') action(mockUsedAvatar);
        });
        component.ngOnInit();
        expect(component['hasSelectedDefaultAvatar']).toBe(true);
    }));

    it('should handle virtualPlayerAdded event with a list of used avatar from the server and with a selected avatar', () => {
        socketServiceSpy.on.and.callFake((event: string, action: (usedAvatars: any) => void) => {
            if (event === 'virtualPlayerAdded') action(mockUsedAvatar);
        });
        inGameServiceSpy.isJoinLobbyPage = true;
        const mockUsedAvatarAfterFilter = [2, 3];
        component.selectedAvatar = 1;
        component.ngOnInit();
        expect(inGameServiceSpy.usedAvatars).toEqual(mockUsedAvatarAfterFilter);
    });

    it('should increment defaultAvatar if it is already used in usedAvatars on init', () => {
        component['hasSelectedDefaultAvatar'] = false;
        spyOn(component, 'selectAvatar');
        inGameServiceSpy.usedAvatars = [0];
        component['selectDefaultAvatar']();
        expect(component.selectAvatar).toHaveBeenCalledWith(1);
    });

    it('should open snackbar if all avatars are used in usedAvatars on init', () => {
        component['hasSelectedDefaultAvatar'] = false;
        spyOn(component, 'selectAvatar');
        spyOn(component['snackBar'], 'open');
        inGameServiceSpy.usedAvatars = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
        component['selectDefaultAvatar']();
        expect(component.selectAvatar).not.toHaveBeenCalled();
        expect(component['snackBar'].open).toHaveBeenCalled();
    });
});
