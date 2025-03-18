import { Component, EventEmitter } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { provideRouter, Router, Routes } from '@angular/router';
import { PlayMapComponent } from '@app/components/play-map/play-map.component';
import { PlayerInfoComponent } from '@app/components/player-info/player-info.component';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { FORM_PLAYER_MOCK } from '@common/constants/form-player-constants';
import { MOCK_LOBBY } from '@common/constants/mock-constants';
import { PlayGamePageComponent } from './play-game-page.component';
import SpyObj = jasmine.SpyObj;
import { FormPlayer } from '@common/interfaces/form-player';
import { of, Subscription } from 'rxjs';
import { MatDialog, MatDialogRef} from '@angular/material/dialog';
import { AbandonDialogComponent } from '@app/components/abandon-dialog/abandon-dialog.component';
import { TileTypes } from '@common/enums/tile-type';

const routes: Routes = [];
const ENEMY_STATS = {health: 4, speed: 4, attack: 4, defense: 4, movement: 4, battlesWon: 0};
const ENEMY_MOCK: FormPlayer = {name:'enemy', imageAvatarUrl: '', stats: ENEMY_STATS, dice4Value: 'attack', dice6Value: 'defense'};

@Component({
    selector: 'app-play-map',
    standalone: true,
    template: '',
})
class MockPlayMapComponent {}

@Component({
    selector: 'app-player-info',
    standalone: true,
    template: '',
})
class MockPlayerInfoComponent {}

describe('PlayGamePageComponent', () => {
    let component: PlayGamePageComponent;
    let fixture: ComponentFixture<PlayGamePageComponent>;
    let socketServiceSpy: SpyObj<SocketClientService>;
    let routerSpy: SpyObj<Router>;
    let inGameServiceSpy: jasmine.SpyObj<InGameService>;
    let dialogSpy: jasmine.SpyObj<MatDialog>;
    
    
    
    beforeEach(async () => {
        socketServiceSpy = jasmine.createSpyObj('SocketClientService', ['on', 'send', 'off']);
        routerSpy = jasmine.createSpyObj('Router', ['navigate']);
        inGameServiceSpy = jasmine.createSpyObj('InGameService', ['setBattlesWon',
            'calculateRemainingMovement', 'setIceEffect', 'getReachableTiles', 'toggleDebugMode'
        ]);
        dialogSpy = jasmine.createSpyObj('MatDialog', ['open']);
        await TestBed.configureTestingModule({
            imports: [PlayGamePageComponent],
            providers: [
                { provide: InGameService, useValue: inGameServiceSpy },
                { provide: SocketClientService, useValue: socketServiceSpy },
                { provide: Router, useValue: routerSpy },
                { provide: MatDialog, useValue: dialogSpy},
                provideRouter(routes),
            ],
        }).compileComponents();
    });
    beforeEach(()=>{
        TestBed.overrideComponent(PlayGamePageComponent, {
            add: { imports: [MockPlayMapComponent, MockPlayerInfoComponent] },
            remove: { imports: [PlayMapComponent, PlayerInfoComponent] },
        });
        fixture = TestBed.createComponent(PlayGamePageComponent);
        component = fixture.debugElement.componentInstance;
        inGameServiceSpy.lobby = MOCK_LOBBY;
        inGameServiceSpy.inCombatPlayers = [];
        inGameServiceSpy.selfPlayer = {...FORM_PLAYER_MOCK};
        spyOn(component['snackBar'], 'open');
        spyOn(component['snackBar'], 'dismiss');
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should toggle debug mode on key press', ()=>{
        component.onToggleDebugMode(new KeyboardEvent('keydown'));
        expect(inGameServiceSpy.toggleDebugMode).toHaveBeenCalled();
    });
    it('should initialize battlesWon if selfPlayer exists', ()=>{
        expect(inGameServiceSpy.selfPlayer?.stats.battlesWon).toBe(0);
    });
    it('should return false if timeLeft is 0', ()=>{
        component.timeLeft = 0;
        expect(component.isWithinTurnTime).toBeFalse();
    });
    it('should correctly if is within battle', ()=>{
        inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK, {} as FormPlayer];
        expect(component.isInBattle).toBeTrue();
    });
    it('should flip isInAction when startAction() is called', ()=>{
        inGameServiceSpy.isInAction = false;
        component.startAction();
        expect(inGameServiceSpy.isInAction).toBeTrue();
        component.startAction();
        expect(inGameServiceSpy.isInAction).toBeFalse();      
    });
    it('should send the correct lobby code when ending turn', ()=>{
        inGameServiceSpy.lobby = MOCK_LOBBY;
        component.endTurn();
        expect(socketServiceSpy.send).toHaveBeenCalledOnceWith('endTurnEarly', '0000');
    });
    it('should send the correct events when abandoning', ()=>{
        const abandonEvent = new EventEmitter<void>();
        const dialogRefMock = {
            componentInstance: {abandonEvent},
            afterClosed: () => of(null),
        }
        dialogSpy.open.and.returnValue(dialogRefMock as MatDialogRef<AbandonDialogComponent>);
        component.FF();
        abandonEvent.emit();
        
        expect(component.dialog.open).toHaveBeenCalled();
        //expect(socketServiceSpy.send).toHaveBeenCalledOnceWith('guestLeaveLobby', );
    });
    it('should unsubscribe playerListSubscription on destroy', ()=>{
        component.playerListSubscription = new Subscription();
        spyOn(component.playerListSubscription, 'unsubscribe');
        component.ngOnDestroy();
        expect(component.playerListSubscription.unsubscribe).toHaveBeenCalled();
    });
    it('should return activePlayer turn', ()=>{
        inGameServiceSpy.currentActivePlayer = FORM_PLAYER_MOCK;
        expect(component.activePlayerName).toBe(FORM_PLAYER_MOCK.name);
    });
    it('should open snackbar when new turn', fakeAsync(()=>{
        const TICK_3SEC = 3500;
        component.openSnackBarPlayerTurn('test');
        tick(TICK_3SEC);
        fixture.detectChanges();
        fixture.whenStable().then(()=>{
            expect(component['snackBar'].open).toHaveBeenCalledWith('Le tour est à: test', 'Fermer');
            expect(component['snackBar'].dismiss).toHaveBeenCalled();
        });
    }));
    it('should attack enemy and send to server', ()=>{
        inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK, ENEMY_MOCK];
        component.attack();
        expect(socketServiceSpy.send).toHaveBeenCalled();
    });
    it('should send send stats with debuff when on ice', ()=>{
        if (inGameServiceSpy.lobby)
            inGameServiceSpy.lobby.game.map[0] = {
                id: '0;0',
                position: {x:0,y:0},
                type: TileTypes.Ice,
                hasObject: false,
                image: '',
                player: ENEMY_MOCK
            };
        inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK, ENEMY_MOCK];
        component.attack();
        expect(socketServiceSpy.send).toHaveBeenCalled();
        inGameServiceSpy.lobby = MOCK_LOBBY;
    });
    it('should only try to evade if evadeCount is > 0', ()=>{
        inGameServiceSpy.evadeAttemptsRemaining = 2;
        component.evade();
        expect(inGameServiceSpy.evadeAttemptsRemaining).toBe(1);
        expect(socketServiceSpy.send).toHaveBeenCalled();
    });
    it('should ', ()=>{

    });
    it('should ', ()=>{

    });
});
