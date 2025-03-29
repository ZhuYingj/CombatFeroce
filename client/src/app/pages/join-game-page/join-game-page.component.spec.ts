/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable max-classes-per-file */ // Pour les mocks des components
import { provideHttpClient } from '@angular/common/http';
import { Component, forwardRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { provideRouter, Router, Routes } from '@angular/router';
import { CharacterFormComponent } from '@app/components/character-form/character-form.component';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { GameDataFormService } from '@app/services/game-data-form-services/game-data-form.service';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { LobbyService } from '@app/services/lobby-services/lobby.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { FORM_PLAYER_MOCK } from '@common/constants/form-player-constants';
import { MOCK_LOBBY } from '@common/constants/mock-constants';
import { NgOtpInputComponent } from 'ng-otp-input';
import { of, throwError } from 'rxjs';
import { JoinGamePageComponent } from './join-game-page.component';
import SpyObj = jasmine.SpyObj;

const routes: Routes = [];
@Component({
    selector: 'app-character-form',
    template: '',
    standalone: true,
})
export class MockCharacterFormComponent {}
@Component({
    selector: 'app-home-button',
    template: '',
    standalone: true,
})
export class MockHomeButtonComponent {}
@Component({
    /* eslint-disable-next-line @angular-eslint/component-selector */ // Component importé
    selector: 'ng-otp-input',
    template: '',
    standalone: true,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR, 
            useExisting: forwardRef(() => MockOtpInputComponent),
            multi: true,
        },
    ],
})
export class MockOtpInputComponent {
    /* eslint-disable @typescript-eslint/no-empty-function */ // Afin de bien mock ce component importé
    writeValue(): void {}
    registerOnChange(): void {}
    registerOnTouched(): void {}
    setDisabledState?(): void {}
}
describe('JoinGamePageComponent', () => {
    let component: JoinGamePageComponent;
    let fixture: ComponentFixture<JoinGamePageComponent>;
    let routerSpy: SpyObj<Router>;
    let snackSpy: SpyObj<MatSnackBar>;
    let inGameServiceSpy: SpyObj<InGameService>;
    let lobbyServiceSpy: SpyObj<LobbyService>;
    let gameDataFormSpy: SpyObj<GameDataFormService>;
    let socketServiceSpy: SpyObj<SocketClientService>;
    beforeEach(async () => {
        gameDataFormSpy = jasmine.createSpyObj('GameDataFormService', ['clearStoredData']);
        routerSpy = jasmine.createSpyObj('Router', ['navigate']);
        lobbyServiceSpy = jasmine.createSpyObj('LobbyService', ['createLobby', 'getLobbyByCode', 'joinLobby']);
        socketServiceSpy = jasmine.createSpyObj('SocketClientService', ['emit', 'send', 'on', 'off']);
        inGameServiceSpy = jasmine.createSpyObj('InGameService', ['clearData']);
        snackSpy = jasmine.createSpyObj('MatSnackBar', ['open']);
        await TestBed.configureTestingModule({
            imports: [JoinGamePageComponent, BrowserAnimationsModule],
            providers: [
                { provide: GameDataFormService, useValue: gameDataFormSpy },
                { provide: Router, useValue: routerSpy },
                { provide: LobbyService, useValue: lobbyServiceSpy },
                { provide: SocketClientService, useValue: socketServiceSpy },
                { provide: InGameService, useValue: inGameServiceSpy },
                { provide: MatSnackBar, useValue: snackSpy },
                provideHttpClient(),
                provideRouter(routes),
            ],
        }).compileComponents();
    });
    beforeEach(() => {
        TestBed.overrideComponent(JoinGamePageComponent, {
            add: { imports: [MockHomeButtonComponent, MockCharacterFormComponent, MockOtpInputComponent] },
            remove: { imports: [HomeButtonComponent, CharacterFormComponent, NgOtpInputComponent] },
        });
        fixture = TestBed.createComponent(JoinGamePageComponent);
        component = fixture.debugElement.componentInstance;
        fixture.detectChanges();
    });
    it('should create', () => {
        expect(component).toBeTruthy();
    });
    it('should listen to hostQuit event on event', () => {
        const mockData = { message: 'Host has quit the lobby' };
        expect(inGameServiceSpy.isJoinLobbyPage).toBe(true);
        socketServiceSpy.on.and.callFake((event: string, action: (data: any) => void) => {
            if (event === 'hostQuit') action(mockData);
        });
        component.ngOnInit();
        expect(routerSpy.navigate).toHaveBeenCalled();
        expect(inGameServiceSpy.clearData).toHaveBeenCalled();
    });

    it('should show character-form if lobby is valid on validateLobby', () => {
        lobbyServiceSpy.getLobbyByCode.and.returnValue(of(MOCK_LOBBY));
        component.validateLobby();
        expect(component.lobbyValid).toBe(true);
        expect(component.lobbyMessageError).toEqual('');
        expect(inGameServiceSpy.lobby).toEqual(MOCK_LOBBY);
        expect(socketServiceSpy.send).toHaveBeenCalled();
    });

    it('name should be empty if code input is not valid', () => {
        component.lobbyForm.controls['codeLobby'].setValue('');
        expect(component.lobbyCode).toEqual('');
    });
    
    it('name should not be empty if code input is valid', () => {
        lobbyServiceSpy.getLobbyByCode.and.returnValue(of(MOCK_LOBBY));  
        component.lobbyForm.controls['codeLobby'].setValue(MOCK_LOBBY.code);
        expect(component.lobbyCode).toEqual(MOCK_LOBBY.code);
        expect(lobbyServiceSpy.getLobbyByCode).toHaveBeenCalledWith(MOCK_LOBBY.code);
    });
    it('should show message error if lobby is not valid on validateLobby', () => {
        const mockErrorMessage = 'Lobby not found';
        lobbyServiceSpy.getLobbyByCode.and.returnValue(throwError(() => ({ error: { message: mockErrorMessage } })));
        component.validateLobby();
        expect(snackSpy.open).toHaveBeenCalled();
    });
    it('should do nothing if lobby is not valid on joinLobby', () => {
        gameDataFormSpy.formInfo = null;
        component.joinLobby();
        expect(inGameServiceSpy.lobby).toBeUndefined();
    });
    it('should join lobby if there is no error', () => {
        gameDataFormSpy.formInfo = FORM_PLAYER_MOCK;
        lobbyServiceSpy.joinLobby.and.returnValue(of(MOCK_LOBBY));
        component.joinLobby();
        expect(inGameServiceSpy.lobby).toEqual(MOCK_LOBBY);
        expect(socketServiceSpy.send).toHaveBeenCalled();
        expect(inGameServiceSpy.selfPlayer).toBe(MOCK_LOBBY.players[MOCK_LOBBY.players.length - 1]);
        expect(socketServiceSpy.off).toHaveBeenCalled();
        expect(routerSpy.navigate).toHaveBeenCalled();
    });
    it('should show message error if there is an error with joining the lobby', () => {
        const mockErrorMessage = 'Erreur';
        gameDataFormSpy.formInfo = FORM_PLAYER_MOCK;
        lobbyServiceSpy.joinLobby.and.returnValue(throwError(() => ({ error: { message: mockErrorMessage } })));
        component.joinLobby();
        expect(snackSpy.open).toHaveBeenCalled();
    });
    it('should clear every data and attribute on leave', () => {
        component.leaveLobby();
        expect(component.lobbyCode).toEqual('');
        expect(component.lobbyMessageError).toEqual('');
        expect(component.lobbyValid).toBe(false);
        expect(socketServiceSpy.send).toHaveBeenCalled();
        expect(gameDataFormSpy.clearStoredData).toHaveBeenCalled();
        expect(socketServiceSpy.off).toHaveBeenCalled();
    });
});