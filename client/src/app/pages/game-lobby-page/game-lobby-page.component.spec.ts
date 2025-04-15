import { provideHttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { HomeButtonComponent } from '@app/components/home-button/home-button.component';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { LobbyService } from '@app/services/lobby-services/lobby.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { FORM_PLAYER_AI_MOCK, FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2 } from '@common/constants/form-player-constants';
import { MOCK_LOBBY } from '@common/constants/mock-constants';
import { AiType } from '@common/enums/form-player-enum';
import { of, throwError } from 'rxjs';
import { GameLobbyPageComponent } from './game-lobby-page.component';
import SpyObj = jasmine.SpyObj;
import { GameMode } from '@common/enums/game-mode';
import { Game } from '@common/interfaces/game';
/* eslint-disable @typescript-eslint/no-explicit-any */ // Pour les callback des sockets.send

@Component({
    selector: 'app-home-button',
    standalone: true,
    template: '',
})
class MockHomeButtonComponent {}

describe('GameLobbyPageComponent', () => {
    let component: GameLobbyPageComponent;
    let fixture: ComponentFixture<GameLobbyPageComponent>;
    let inGameServiceSpy: jasmine.SpyObj<InGameService>;
    let socketServiceSpy: SpyObj<SocketClientService>;
    let lobbyServiceSpy: SpyObj<LobbyService>;
    let routerSpy: SpyObj<Router>;
    const aiPlayer = { ...FORM_PLAYER_AI_MOCK, type: AiType.Aggressive };
    const lobbyMockEvent = { ...MOCK_LOBBY, players: [aiPlayer] };

    beforeEach(async () => {
        inGameServiceSpy = jasmine.createSpyObj('InGameService', ['addPlayerToGame', 'clearData']);
        socketServiceSpy = jasmine.createSpyObj('SocketClientService', ['on', 'send', 'off']);
        lobbyServiceSpy = jasmine.createSpyObj('LobbyService', [
            'updateLobbyAccesibility',
            'getLobbyAccesibility',
            'kickPlayer',
            'deleteLobby',
            'addVirtualPlayer',
            'updateAiType',
        ]);
        lobbyServiceSpy.updateLobbyAccesibility.and.returnValue(of(MOCK_LOBBY));
        lobbyServiceSpy.getLobbyAccesibility.and.returnValue(of(true));
        lobbyServiceSpy.kickPlayer.and.returnValue(of(MOCK_LOBBY));
        lobbyServiceSpy.deleteLobby.and.returnValue(of());
        lobbyServiceSpy.addVirtualPlayer.and.returnValue(of(MOCK_LOBBY));
        lobbyServiceSpy.updateAiType.and.returnValue(of(aiPlayer));
        routerSpy = jasmine.createSpyObj('Router', ['navigate']);

        await TestBed.configureTestingModule({
            imports: [GameLobbyPageComponent],
            providers: [
                { provide: InGameService, useValue: inGameServiceSpy },
                { provide: LobbyService, useValue: lobbyServiceSpy },
                { provide: SocketClientService, useValue: socketServiceSpy },
                { provide: Router, useValue: routerSpy },
                provideHttpClient(),
            ],
        }).compileComponents();
    });

    beforeEach(() => {
        TestBed.overrideComponent(GameLobbyPageComponent, {
            add: { imports: [MockHomeButtonComponent] },
            remove: { imports: [HomeButtonComponent] },
        });
        fixture = TestBed.createComponent(GameLobbyPageComponent);
        component = fixture.debugElement.componentInstance;
        inGameServiceSpy.lobby = MOCK_LOBBY;
        spyOn(component['dialog'], 'open');
        spyOn(component['snackBar'], 'open');
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should update player list and lobby accessibility on updatePlayerList event', () => {
        /* eslint-disable-next-line @typescript-eslint/no-magic-numbers */ // Pour l'argument
        const updatePlayerListCallback = socketServiceSpy.on.calls.argsFor(0)[1];
        updatePlayerListCallback(MOCK_LOBBY.players);
        expect(socketServiceSpy.on).toHaveBeenCalledWith('updatePlayerList', jasmine.any(Function));
        expect(lobbyServiceSpy.getLobbyAccesibility).toHaveBeenCalledWith(inGameServiceSpy.lobby?.code ?? '');
    });

    it('should handle lobby exit on kickedFromLobby event', () => {
        /* eslint-disable-next-line @typescript-eslint/no-magic-numbers */ // Pour l'argument
        const kickedFromLobbyCallback = socketServiceSpy.on.calls.argsFor(1)[1];
        kickedFromLobbyCallback({ message: 'kick from lobby' });
        expect(socketServiceSpy.on).toHaveBeenCalledWith('kickedFromLobby', jasmine.any(Function));
        expect(routerSpy.navigate).toHaveBeenCalledWith(['/home']);
        expect(inGameServiceSpy.clearData).toHaveBeenCalled();
        expect(component['snackBar'].open).toHaveBeenCalled();
    });

    it('should handle lobby exit on hostQuit event if not host', () => {
        component.isHost = false;
        /* eslint-disable-next-line @typescript-eslint/no-magic-numbers */ // Pour l'argument
        const hostQuitCallback = socketServiceSpy.on.calls.argsFor(2)[1];
        hostQuitCallback({ message: 'host left the lobby' });
        expect(socketServiceSpy.on).toHaveBeenCalledWith('hostQuit', jasmine.any(Function));
        expect(inGameServiceSpy.clearData).toHaveBeenCalled();
        expect(routerSpy.navigate).toHaveBeenCalledWith(['/home']);
    });

    it('should change lobby accessibility after toggle lock', () => {
        component.isHost = true;
        lobbyServiceSpy.updateLobbyAccesibility.and.returnValue(of(MOCK_LOBBY));
        component.toggleLock();
        expect(lobbyServiceSpy.updateLobbyAccesibility).toHaveBeenCalledWith(MOCK_LOBBY.code, { isLocked: MOCK_LOBBY.isLocked });
    });

    it('should not change lobby accessibility after toggle lock if no lobby', () => {
        inGameServiceSpy.lobby = null;
        component.toggleLock();
        expect(inGameServiceSpy.lobby).toEqual(null);
    });

    it('should handle error of lobby accessibility', () => {
        component.isHost = true;
        lobbyServiceSpy.updateLobbyAccesibility.and.returnValue(throwError(() => ({ error: { message: 'Erreur' } })));
        component.toggleLock();
        expect(component['dialog'].open).toHaveBeenCalled();
    });

    it('should kick player', () => {
        component.selectedPlayer = FORM_PLAYER_MOCK;
        component.kickPlayer();
        expect(lobbyServiceSpy.kickPlayer).toHaveBeenCalledWith(MOCK_LOBBY.code, FORM_PLAYER_MOCK);
        expect(inGameServiceSpy.lobby).toEqual(MOCK_LOBBY);
        expect(socketServiceSpy.send).toHaveBeenCalledWith('kickPlayer', { player: FORM_PLAYER_MOCK, lobbyCode: MOCK_LOBBY.code });
        expect(component.selectedPlayer).toBeNull();
    });

    it('should not kick player if no player is selected', () => {
        component.selectedPlayer = null;
        component.kickPlayer();
        expect(lobbyServiceSpy.kickPlayer).not.toHaveBeenCalled();
        expect(socketServiceSpy.send).not.toHaveBeenCalled();
        expect(component.selectedPlayer).toBeNull();
    });

    it('should handle error in kick player', () => {
        component.selectedPlayer = FORM_PLAYER_MOCK;
        lobbyServiceSpy.kickPlayer.and.returnValue(throwError(() => ({ error: { message: 'Erreur' } })));
        component.kickPlayer();
        expect(lobbyServiceSpy.kickPlayer).toHaveBeenCalled();
        expect(component['dialog'].open).toHaveBeenCalled();
    });

    it('should delete lobby', () => {
        component.isHost = true;
        lobbyServiceSpy.deleteLobby.and.returnValue(of(undefined));
        component.deleteLobby();
        expect(socketServiceSpy.send).toHaveBeenCalledWith('hostQuit', MOCK_LOBBY.code);
        expect(lobbyServiceSpy.deleteLobby).toHaveBeenCalledWith(MOCK_LOBBY.code);
        expect(inGameServiceSpy.clearData).toHaveBeenCalled();
    });

    it('should not delete lobby if lobby is null', () => {
        component.isHost = true;
        inGameServiceSpy.lobby = null;
        lobbyServiceSpy.deleteLobby.and.returnValue(throwError(() => ({ error: { message: 'Erreur' } })));
        component.deleteLobby();
        expect(lobbyServiceSpy.deleteLobby).not.toHaveBeenCalled();
    });

    it('should handle deleteLobby error', () => {
        component.isHost = true;
        lobbyServiceSpy.deleteLobby.and.returnValue(throwError(() => ({ error: { message: 'Erreur' } })));
        component.deleteLobby();
        expect(socketServiceSpy.send).toHaveBeenCalledWith('hostQuit', MOCK_LOBBY.code);
        expect(lobbyServiceSpy.deleteLobby).toHaveBeenCalledWith(MOCK_LOBBY.code);
        expect(component['dialog'].open).toHaveBeenCalled();
    });

    it('guest should leave if is not the host of the lobby', () => {
        component.isHost = false;
        inGameServiceSpy.selfPlayer = FORM_PLAYER_MOCK;
        component.deleteLobby();
        expect(socketServiceSpy.send).toHaveBeenCalledWith('guestLeaveLobby', {
            player: inGameServiceSpy.selfPlayer,
            lobbyCode: inGameServiceSpy.lobby?.code,
        });
        expect(lobbyServiceSpy.kickPlayer).toHaveBeenCalled();
        expect(inGameServiceSpy.clearData).toHaveBeenCalled();
    });

    it('should handle error when guestLeaveLobby when deleteLobby is called', () => {
        component.isHost = false;
        inGameServiceSpy.selfPlayer = FORM_PLAYER_MOCK;
        lobbyServiceSpy.kickPlayer.and.returnValue(throwError(() => ({ error: { message: 'Erreur' } })));
        component.deleteLobby();
        expect(component['dialog'].open).toHaveBeenCalled();
    });

    it('should clearData if all conditions are false in deleteLobby', () => {
        component.isHost = false;
        inGameServiceSpy.selfPlayer = null;
        lobbyServiceSpy.kickPlayer.and.returnValue(throwError(() => ({ error: { message: 'Erreur' } })));
        component.deleteLobby();
        expect(lobbyServiceSpy.deleteLobby).not.toHaveBeenCalled();
        expect(lobbyServiceSpy.kickPlayer).not.toHaveBeenCalled();
        expect(component['dialog'].open).not.toHaveBeenCalled();
        expect(inGameServiceSpy.clearData).not.toHaveBeenCalled();
    });

    it('should add virtual player', () => {
        inGameServiceSpy.usedAvatars = [1];
        component.addVirtualPlayer();
        expect(lobbyServiceSpy.addVirtualPlayer).toHaveBeenCalledWith(MOCK_LOBBY.code, inGameServiceSpy.usedAvatars);
        expect(socketServiceSpy.send).toHaveBeenCalledWith('virtualPlayerAdded', { lobbyCode: MOCK_LOBBY.code, players: MOCK_LOBBY.players });
    });

    it('should handle lobby exit', () => {
        const message = 'Lobby closed';
        component['handleLobbyExit'](message);
        expect(routerSpy.navigate).toHaveBeenCalledWith(['/home']);
        expect(inGameServiceSpy.clearData).toHaveBeenCalled();
    });

    it('should subscribe to socket events on init', () => {
        component.ngOnInit();
        expect(socketServiceSpy.on).toHaveBeenCalledWith('updatePlayerList', jasmine.any(Function));
        expect(socketServiceSpy.on).toHaveBeenCalledWith('kickedFromLobby', jasmine.any(Function));
        expect(socketServiceSpy.on).toHaveBeenCalledWith('hostQuit', jasmine.any(Function));
        expect(socketServiceSpy.on).toHaveBeenCalledWith('lobbyAccess', jasmine.any(Function));
        expect(socketServiceSpy.on).toHaveBeenCalledWith('navigateToPlayScreen', jasmine.any(Function));
    });

    it('should unsubscribe from socket events on destroy', () => {
        component.ngOnDestroy();
        expect(socketServiceSpy.off).toHaveBeenCalledWith('updatePlayerList');
        expect(socketServiceSpy.off).toHaveBeenCalledWith('navigateToPlayScreen');
        expect(socketServiceSpy.off).toHaveBeenCalledWith('kickedFromLobby');
        expect(socketServiceSpy.off).toHaveBeenCalledWith('lobbyAccess');
        expect(socketServiceSpy.off).toHaveBeenCalledWith('hostQuit');
    });

    it('should call socketService.send and navigate when startGame is called', () => {
        component.startGame();
        expect(socketServiceSpy.send).toHaveBeenCalled();
        expect(routerSpy.navigate).toHaveBeenCalledWith(['/play']);
    });

    it('should navigate to /play when navigateToPlayScreen when receiving event from host', () => {
        component.isHost = false;
        // eslint-disable-next-line @typescript-eslint/ban-types
        socketServiceSpy.on.and.callFake((event: string, action: Function) => {
            if (event === 'navigateToPlayScreen') action();
        });
        component.ngOnInit();
        expect(routerSpy.navigate).toHaveBeenCalledWith(['/play']);
    });

    it('should toggle lobby lock status on lobbyAccess event for non-host', () => {
        component.isHost = false;
        const beforeToggle = inGameServiceSpy.lobby?.isLocked;
        // eslint-disable-next-line @typescript-eslint/ban-types
        socketServiceSpy.on.and.callFake((event: string, action: Function) => {
            if (event === 'lobbyAccess') action();
        });
        component.ngOnInit();
        expect(inGameServiceSpy.lobby?.isLocked).toEqual(!beforeToggle);
    });

    it('should change inGameService usedAvatars on event avatarListUpdated', () => {
        const usedAvatarsMock = [1];
        // eslint-disable-next-line @typescript-eslint/ban-types
        socketServiceSpy.on.and.callFake((event: string, action: Function) => {
            if (event === 'avatarListUpdated') action(usedAvatarsMock);
        });
        component.ngOnInit();
        expect(inGameServiceSpy.usedAvatars).toEqual(usedAvatarsMock);
    });

    it('should change aiType on event', () => {
        inGameServiceSpy.lobby = lobbyMockEvent;
        // eslint-disable-next-line @typescript-eslint/ban-types
        socketServiceSpy.on.and.callFake((event: string, action: Function) => {
            if (event === 'aiTypeChanged') action(aiPlayer);
        });
        component.ngOnInit();
        expect(inGameServiceSpy.lobby?.players[0].type).toBe(aiPlayer.type);
    });

    it('should not update AiType if it is the same', () => {
        component.changeVirtualPlayerType(aiPlayer, AiType.Aggressive);
        expect(lobbyServiceSpy.updateAiType).not.toHaveBeenCalled();
    });

    it('should update AiType if new type is different', () => {
        inGameServiceSpy.lobby = lobbyMockEvent;
        component.changeVirtualPlayerType(aiPlayer, AiType.Defensive);
        expect(lobbyServiceSpy.updateAiType).toHaveBeenCalledWith(lobbyMockEvent.code, aiPlayer, AiType.Defensive);
    });
    it('should not start game if odd number of players in ctf lobby', () => {
        inGameServiceSpy.lobby = { ...MOCK_LOBBY, game: { mode: GameMode.Ctf } as Game };
        inGameServiceSpy.lobby.players = [FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2, { ...FORM_PLAYER_MOCK, name: 'aa' }];
        component.startGame();
        expect(component['snackBar'].open).toHaveBeenCalled();
    });
});
