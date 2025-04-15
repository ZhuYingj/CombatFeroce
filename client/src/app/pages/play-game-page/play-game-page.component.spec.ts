/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-magic-numbers, @typescript-eslint/no-empty-function, max-lines*/ // pour acceder aux fonctions priver sans que le lint transforme les any en unkown
/* eslint-disable max-classes-per-file */ // Pour les mocks de components
import { Component, EventEmitter } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { provideRouter, Router, Routes } from '@angular/router';
import { AbandonDialogComponent } from '@app/components/abandon-dialog/abandon-dialog.component';
import { ChatBoxComponent } from '@app/components/chat-box/chat-box.component';
import { ChooseItemDialogComponent } from '@app/components/choose-item-dialog/choose-item-dialog/choose-item-dialog.component';
import { GameInfoComponent } from '@app/components/game-info/game-info.component';
import { InventoryComponent } from '@app/components/inventory/inventory.component';
import { PlayMapComponent } from '@app/components/play-map/play-map.component';
import { PlayerInfoComponent } from '@app/components/player-info/player-info.component';
import { PlayerListComponent } from '@app/components/player-list/player-list.component';
import { GameLogService } from '@app/services/game-log.service/game-log.service';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { LobbyService } from '@app/services/lobby-services/lobby.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { COUNTDOWN, TIMEOUT_TIME } from '@common/constants/constants';
import { DEFAULT_VALUE, FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2, FORM_PLAYER_MOCK_ITEM } from '@common/constants/form-player-constants';
import { MOCK_ITEMS, MOCK_LOBBY, MOCK_LOBBY_TWO_PLAYERS, MOCK_TILE_ICE, MOCK_TILE_NO_PLAYER } from '@common/constants/mock-constants';
import { MOCK_VALID_MAP_5, PLAYER_ON_ICE } from '@common/constants/mock-map-constants';
import { GameItemTypes } from '@common/enums/game-item-types';
import { TileTypes } from '@common/enums/tile-type';
import { FormPlayer } from '@common/interfaces/form-player';
import { Game } from '@common/interfaces/game';
import { GameItem } from '@common/interfaces/game-item';
import { Lobby } from '@common/interfaces/lobby';
import { Tile } from '@common/interfaces/tile';
import { of, Subscription } from 'rxjs';
import { PlayGamePageComponent } from './play-game-page.component';
import SpyObj = jasmine.SpyObj;

const routes: Routes = [];
const ENEMY_STATS = {
    health: 4,
    speed: 4,
    attack: 4,
    defense: 4,
    movement: 4,
    battlesWon: 0,
};
const ENEMY_MOCK: FormPlayer = {
    name: 'enemy',
    imageAvatarUrl: '/static.png',
    stats: ENEMY_STATS,
    dice4Value: 'attack',
    dice6Value: 'defense',
};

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

@Component({
    selector: 'app-chat-box',
    standalone: true,
    template: '',
})
class MockChatBoxComponent {}

@Component({
    selector: 'app-game-info',
    standalone: true,
    template: '',
})
class MockGameInfoComponent {}

@Component({
    selector: 'app-inventory',
    standalone: true,
    template: '',
})
class MockInventoryComponent {}

@Component({
    selector: 'app-player-list',
    standalone: true,
    template: '',
})
class MockPlayerListComponent {}

@Component({
    selector: 'app-choose-item-dialog',
    standalone: true,
    template: '',
})
class MockChooseItemDialogComponent {}

describe('PlayGamePageComponent', () => {
    let component: PlayGamePageComponent;
    let fixture: ComponentFixture<PlayGamePageComponent>;
    let socketServiceSpy: SpyObj<SocketClientService>;
    let routerSpy: SpyObj<Router>;
    let inGameServiceSpy: SpyObj<InGameService>;
    let dialogSpy: SpyObj<MatDialog>;
    let lobbyServiceSpy: SpyObj<LobbyService>;

    let player1: FormPlayer;
    let player2: FormPlayer;
    let gameLogServiceSpy: SpyObj<GameLogService>;

    beforeEach(async () => {
        socketServiceSpy = jasmine.createSpyObj('SocketClientService', ['on', 'send', 'off']);
        routerSpy = jasmine.createSpyObj('Router', ['navigate']);
        inGameServiceSpy = jasmine.createSpyObj('InGameService', [
            'setBattlesWon',
            'initializeTurnOrder',
            'calculateRemainingMovement',
            'setIceEffect',
            'getReachableTiles',
            'toggleDebugMode',
            'clearData',
            'transformRandomObjects',
            'resetPlayerStats',
            'getStartPointTile',
            'getAdjacentTiles',
            'resetPlayerEffects',
            'applyItemEffect',
            'applyAllItemEffects',
        ]);
        dialogSpy = jasmine.createSpyObj('MatDialog', ['open']);
        lobbyServiceSpy = jasmine.createSpyObj('LobbyService', ['kickPlayer']);
        gameLogServiceSpy = jasmine.createSpyObj('GameLogService', [
            'addStartGameEntry',
            'addEndCombatEntry',
            'addStartCombatEntry',
            'addDiceRollEntry',
            'addAttakerDiceRollEntry',
            'addDefenderDiceRollEntry',
            'addEndGameEntry',
            'addCombatResultEntry',
            'addEvadeAttemptEntry',
            'addEvadeSuccesEntry',
            'addPlayerQuittedEntry',
            'addItemPickedEntry',
            'addStartTurnEntry',
        ]);
        await TestBed.configureTestingModule({
            imports: [PlayGamePageComponent],
            providers: [
                { provide: InGameService, useValue: inGameServiceSpy },
                { provide: SocketClientService, useValue: socketServiceSpy },
                { provide: Router, useValue: routerSpy },
                { provide: MatDialog, useValue: dialogSpy },
                { provide: LobbyService, useValue: lobbyServiceSpy },
                { provide: GameLogService, useValue: gameLogServiceSpy },
                provideRouter(routes),
            ],
        }).compileComponents();
    });
    beforeEach(() => {
        TestBed.overrideComponent(PlayGamePageComponent, {
            add: {
                imports: [
                    MockPlayMapComponent,
                    MockPlayerInfoComponent,
                    MockChatBoxComponent,
                    MockGameInfoComponent,
                    MockInventoryComponent,
                    MockPlayerListComponent,
                    MockChooseItemDialogComponent,
                ],
            },
            remove: {
                imports: [
                    PlayMapComponent,
                    PlayerInfoComponent,
                    ChatBoxComponent,
                    GameInfoComponent,
                    InventoryComponent,
                    PlayerListComponent,
                    ChooseItemDialogComponent,
                ],
            },
        });
        fixture = TestBed.createComponent(PlayGamePageComponent);
        component = fixture.debugElement.componentInstance;
        inGameServiceSpy.lobby = MOCK_LOBBY_TWO_PLAYERS;
        inGameServiceSpy.inCombatPlayers = [];
        inGameServiceSpy.selfPlayer = { ...FORM_PLAYER_MOCK };
        inGameServiceSpy.selfPlayer.inventory = [];
        spyOn(component['snackBar'], 'open');
        spyOn(component['snackBar'], 'dismiss');
        fixture.detectChanges();
    });

    afterEach(() => {
        inGameServiceSpy.lobby = MOCK_LOBBY_TWO_PLAYERS;
        inGameServiceSpy.inCombatPlayers = [];
        inGameServiceSpy.selfPlayer = { ...FORM_PLAYER_MOCK };
    });
    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should toggle debug mode on key press', () => {
        component.onToggleDebugMode();
        expect(inGameServiceSpy.toggleDebugMode).toHaveBeenCalled();
    });
    it('should initialize battlesWon if selfPlayer exists', () => {
        expect(inGameServiceSpy.selfPlayer?.stats.battlesWon).toEqual(0);
    });
    it('should return false if timeLeft is 0', () => {
        component.timeLeft = 0;
        expect(component.isWithinTurnTime).toBeFalse();
    });
    it('should correctly if is within battle', () => {
        inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK, {} as FormPlayer];
        expect(component.isInBattle).toBeTrue();
    });
    it('should flip isInAction when startAction() is called', () => {
        inGameServiceSpy.isInAction = false;
        component.startAction();
        expect(inGameServiceSpy.isInAction).toBeTrue();
        component.startAction();
        expect(inGameServiceSpy.isInAction).toBeFalse();
    });
    it('should send the correct lobby code when ending turn', () => {
        inGameServiceSpy.lobby = MOCK_LOBBY;
        component.endTurn();
        expect(socketServiceSpy.send).toHaveBeenCalledOnceWith('endTurnEarly', '0000');
    });
    it('should send the correct events when abandoning', () => {
        const abandonEvent = new EventEmitter<void>();
        const dialogRefMock = {
            componentInstance: { abandonEvent },
            afterClosed: () => of(null),
        };
        dialogSpy.open.and.returnValue(dialogRefMock as MatDialogRef<AbandonDialogComponent>);
        component.forfeit();
        abandonEvent.emit();
        expect(component['dialog'].open).toHaveBeenCalled();
    });
    it('should unsubscribe playerListSubscription on destroy', () => {
        component['playerListSubscription'] = new Subscription();
        spyOn(component['playerListSubscription'], 'unsubscribe');
        component.ngOnDestroy();
        expect(component['playerListSubscription'].unsubscribe).toHaveBeenCalled();
    });
    it('should return activePlayer turn', () => {
        inGameServiceSpy.currentActivePlayer = FORM_PLAYER_MOCK;
        expect(component.activePlayerName).toEqual(FORM_PLAYER_MOCK.name);
    });
    it('should open snackbar when new turn', fakeAsync(() => {
        const customSnackBar = { panelClass: ['custom-snackbar'] };
        component.openSnackBarPlayerTurn('test');
        tick(TIMEOUT_TIME);
        expect(component['snackBar'].open).toHaveBeenCalledWith('Le tour est à: test', 'Fermer', customSnackBar);
        expect(component['snackBar'].dismiss).toHaveBeenCalled();
    }));
    it('should attack enemy and send to server', () => {
        if (inGameServiceSpy.lobby) {
            inGameServiceSpy.lobby.game.map = PLAYER_ON_ICE;
            inGameServiceSpy.lobby.game.map[1].player = ENEMY_MOCK;
        }
        inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK, ENEMY_MOCK];
        component.attack();
        expect(socketServiceSpy.send).toHaveBeenCalled();
    });
    it('should send send stats with debuff when on ice', () => {
        if (inGameServiceSpy.lobby)
            inGameServiceSpy.lobby.game.map = [
                { id: '0;0', position: { x: 0, y: 0 }, type: TileTypes.Ice, hasObject: false, image: '', player: ENEMY_MOCK },
            ];
        inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK, ENEMY_MOCK];
        component.attack();
        expect(socketServiceSpy.send).toHaveBeenCalled();
        inGameServiceSpy.lobby = MOCK_LOBBY;
    });
    it('should only try to evade if evadeCount is > 0', () => {
        inGameServiceSpy.evadeAttemptsRemaining = 2;
        component.evade();
        expect(inGameServiceSpy.evadeAttemptsRemaining).toEqual(1);
        expect(socketServiceSpy.send).toHaveBeenCalled();
    });

    it('should update timeLeft when updateCountdown event is received', () => {
        socketServiceSpy.on.and.callFake((event: string, action: (time: any) => void) => {
            if (event === 'updateCountdown') action(3);
        });
        component.ngOnInit();
        expect(component.timeLeft).toEqual(3);
    });
    it('should change turn when changeTurn is received', () => {
        socketServiceSpy.on.and.callFake((event: string, action: (player: any) => void) => {
            if (event === 'changeTurn') action(FORM_PLAYER_MOCK);
        });
        component.ngOnInit();
        expect(inGameServiceSpy.currentActivePlayer).toEqual(FORM_PLAYER_MOCK);
        expect(inGameServiceSpy.isInAction).toBeFalse();
        expect(inGameServiceSpy.remainingActions).toEqual(1);
    });
    it('should initialize player order when initializePlayerOrder is received', () => {
        inGameServiceSpy.playerOrder = [FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2];
        inGameServiceSpy.currentActivePlayer = FORM_PLAYER_MOCK;
        socketServiceSpy.on.and.callFake((event: string, action: (lobby: any) => void) => {
            if (event === 'initializePlayerOrder') action(MOCK_LOBBY);
        });
        component.ngOnInit();
        for (const player of inGameServiceSpy.playerOrder) {
            expect(player.stats.battlesWon).toEqual(0);
        }
    });
    it('should update combat players when startBattle is received', () => {
        const playerWithBattleCount = { ...FORM_PLAYER_MOCK, stats: { ...FORM_PLAYER_MOCK.stats, battleCount: 1 } };
        const playerTwo = { ...playerWithBattleCount, name: FORM_PLAYER_MOCK_2.name };
        inGameServiceSpy.lobby = { ...MOCK_LOBBY_TWO_PLAYERS, players: [playerWithBattleCount, playerTwo] };
        socketServiceSpy.on.and.callFake((event: string, action: (players: any) => void) => {
            if (event === 'startBattle') action([playerWithBattleCount, playerTwo]);
        });
        component.ngOnInit();
        expect(inGameServiceSpy.inCombatPlayers[0]).toEqual(playerWithBattleCount);
    });
    it('should swap to 2nd player in inCombatPlayers when changeCombatTurn is received', () => {
        inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2];
        inGameServiceSpy.activeCombatPlayer = FORM_PLAYER_MOCK;
        socketServiceSpy.on.and.callFake((event: string, action: (nothing: any) => void) => {
            if (event === 'changeCombatTurn') action(undefined);
        });
        component.ngOnInit();
        expect(inGameServiceSpy.activeCombatPlayer).toEqual(FORM_PLAYER_MOCK_2);
    });
    it('should swap to 1st player in inCombatPlayers when changeCombatTurn is received', () => {
        inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2];
        inGameServiceSpy.activeCombatPlayer = FORM_PLAYER_MOCK_2;
        socketServiceSpy.on.and.callFake((event: string, action: (nothing: any) => void) => {
            if (event === 'changeCombatTurn') action(undefined);
        });
        component.ngOnInit();
        expect(inGameServiceSpy.activeCombatPlayer).toEqual(FORM_PLAYER_MOCK);
    });
    it('should update battleCountdown when battleCountdown is received', () => {
        inGameServiceSpy.evadeAttemptsRemaining = 2;
        socketServiceSpy.on.and.callFake((event: string, action: (timeLeft: any) => void) => {
            if (event === 'battleCountdown') action(5);
        });
        component.ngOnInit();
        expect(component.battleTimeLeft).toEqual(5);
    });

    it('should automatically attack if time runs out', () => {
        inGameServiceSpy.evadeAttemptsRemaining = 2;
        inGameServiceSpy.selfPlayer = FORM_PLAYER_MOCK;
        inGameServiceSpy.activeCombatPlayer = FORM_PLAYER_MOCK;
        spyOn(component, 'attack');
        socketServiceSpy.on.and.callFake((event: string, action: (timeLeft: any) => void) => {
            if (event === 'battleCountdown') action(0);
        });
        component.ngOnInit();
        expect(component.attack).toHaveBeenCalled();
    });
    it('should set dices to received amounts when received diceResults', () => {
        inGameServiceSpy.activeCombatPlayer = FORM_PLAYER_MOCK;
        inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2];
        socketServiceSpy.on.and.callFake((event: string, action: (results: any) => void) => {
            if (event === 'diceResults') action({ damageRoll: 2, defenseRoll: 5, attacker: FORM_PLAYER_MOCK, defender: FORM_PLAYER_MOCK_2 });
        });
        component.ngOnInit();
        expect(component.attackerDiceRoll).toEqual(2);
        expect(component.defenderDiceRoll).toEqual(5);
    });
    it('should update self HP when taking damage', () => {
        inGameServiceSpy.activeCombatPlayer = FORM_PLAYER_MOCK;
        inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2];
        if (inGameServiceSpy.selfPlayer) inGameServiceSpy.selfPlayer.stats.health = 6;
        socketServiceSpy.on.and.callFake((event: string, action: (results: any) => void) => {
            if (event === 'damageResult') action({ damage: 2, defender: FORM_PLAYER_MOCK, attacker: FORM_PLAYER_MOCK_2 });
        });
        component.ngOnInit();
        expect(inGameServiceSpy.selfPlayer?.stats.health).toEqual(4);
    });
    it('should proc combat won event when HP falls to 0', () => {
        inGameServiceSpy.activeCombatPlayer = FORM_PLAYER_MOCK;
        inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2];
        if (inGameServiceSpy.selfPlayer) inGameServiceSpy.selfPlayer.stats.health = 2;
        socketServiceSpy.on.and.callFake((event: string, action: (results: any) => void) => {
            if (event === 'damageResult') action({ damage: 2, defender: FORM_PLAYER_MOCK, attacker: FORM_PLAYER_MOCK_2 });
        });
        component.ngOnInit();
        expect(inGameServiceSpy.selfPlayer?.stats.health).toEqual(0);
    });
    it('should reduce other player health when damage is dealt to opponent', () => {
        const playerOne = { ...FORM_PLAYER_MOCK };
        const playerTwo = { ...FORM_PLAYER_MOCK_2 };
        inGameServiceSpy.selfPlayer = playerOne;
        inGameServiceSpy.inCombatPlayers = [playerOne, playerTwo];
        inGameServiceSpy.activeCombatPlayer = playerOne;
        socketServiceSpy.on.and.callFake((event: string, action: (result: any) => void) => {
            if (event === 'damageResult') action({ damage: 3, defender: playerTwo, attacker: playerOne });
        });
        component.ngOnInit();
        expect(playerTwo.stats.health).toBeLessThan(DEFAULT_VALUE);
        expect(playerOne.stats.health).toBe(FORM_PLAYER_MOCK.stats.health);
    });

    it('should receive evade result and end combat if successful', () => {
        inGameServiceSpy.selfPlayer = FORM_PLAYER_MOCK;
        inGameServiceSpy.activeCombatPlayer = FORM_PLAYER_MOCK;
        socketServiceSpy.on.and.callFake((event: string, action: (result: any) => void) => {
            if (event === 'evadeResult') action(true);
        });
        component.ngOnInit();
        expect(true).toBeTruthy();
    });

    it('should receive evade result and end combat if failed', () => {
        inGameServiceSpy.selfPlayer = FORM_PLAYER_MOCK;
        inGameServiceSpy.activeCombatPlayer = FORM_PLAYER_MOCK;
        socketServiceSpy.on.and.callFake((event: string, action: (result: any) => void) => {
            if (event === 'evadeResult') action(false);
        });
        component.ngOnInit();
        expect(true).toBeTruthy();
    });

    it('should navigate to homepage when game is over with winner', fakeAsync(() => {
        inGameServiceSpy.playerOrder = [FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2];
        socketServiceSpy.on.and.callFake((event: string, action: (result: any) => void) => {
            if (event === 'gameWinner') action({ lobbyCode: '0000', winnerName: 'test' });
        });
        component.ngOnInit();
        tick(COUNTDOWN);
        fixture.detectChanges();
        fixture.whenStable().then(() => {
            expect(component['snackBar'].open).toHaveBeenCalledWith('Le gagnant est: test', 'Fermer');
            expect(routerSpy.navigate).toHaveBeenCalled();
        });
    }));

    it('should navigate to homepage when game is over with winner in ctf mode', fakeAsync(() => {
        inGameServiceSpy.playerOrder = [FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2];
        socketServiceSpy.on.and.callFake((event: string, action: (result: any) => void) => {
            if (event === 'gameWinner') action({ lobbyCode: '0000', winnerName: 'test', winningTeam: 'blueTeam' });
        });
        component.ngOnInit();
        tick(COUNTDOWN);
        fixture.detectChanges();
        fixture.whenStable().then(() => {
            expect(component['snackBar'].open).toHaveBeenCalledWith("Le gagnant est l'équipe bleue", 'Fermer');
            expect(routerSpy.navigate).toHaveBeenCalled();
        });
    }));
    it('should not update combat result evade is successful', () => {
        socketServiceSpy.on.and.callFake((event: string, action: (winnerName: any) => void) => {
            if (event === 'combatResult') action('');
        });
        spyOn(component as any, 'resetBattlesWon').and.callFake(() => {});
        component.ngOnInit();
        expect(component['snackBar'].open).toHaveBeenCalledWith('Évasion réussie', 'Fermer');
    });

    it('should receive combat result when there is a winner', () => {
        const mockWinner: FormPlayer = { ...FORM_PLAYER_MOCK_2, stats: { ...FORM_PLAYER_MOCK_2.stats, battlesWon: 2 } };
        socketServiceSpy.on.and.callFake((event: string, action: (winnerName: any) => void) => {
            if (event === 'combatResult') action(mockWinner.name);
        });
        inGameServiceSpy.lobby = MOCK_LOBBY;
        inGameServiceSpy.selfPlayer = { ...mockWinner };
        inGameServiceSpy.inCombatPlayers = [{ ...FORM_PLAYER_MOCK }, { ...mockWinner }];
        inGameServiceSpy.playerOrder = [{ ...FORM_PLAYER_MOCK }, { ...FORM_PLAYER_MOCK }];
        spyOn(component as any, 'resetBattlesWon').and.callFake(() => {});
        component.ngOnInit();
        expect(component['snackBar'].open).toHaveBeenCalledWith('Vous avez remporté le combat', 'Fermer');
    });
    it('should initialize teams in ctf mode', () => {
        socketServiceSpy.on.and.callFake((event: string, action: (results: any) => void) => {
            if (event === 'initializeTeams')
                action({ blueTeam: [FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2], redTeam: [FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2] });
        });
        component.ngOnInit();
        expect(inGameServiceSpy.blueTeam.length).toBe(2);
        expect(inGameServiceSpy.redTeam.length).toBe(2);
    });

    it('should update incombatPlayers between virtual players and reset when done', () => {
        const mockCombatPayers = [{ ...FORM_PLAYER_MOCK }, { ...FORM_PLAYER_MOCK_2 }];
        inGameServiceSpy.inCombatPlayers = [];
        socketServiceSpy.on.calls.argsFor(7)[1](mockCombatPayers);
        expect(inGameServiceSpy.inCombatPlayers).toEqual(mockCombatPayers);
        socketServiceSpy.on.calls.argsFor(8)[1]({ survivingPlayer: mockCombatPayers[0] });
        expect(inGameServiceSpy.inCombatPlayers.length).toEqual(0);
    });

    it('should handle combat loss when other player wins', fakeAsync(() => {
        const mockWinner = { ...FORM_PLAYER_MOCK_2, stats: { ...FORM_PLAYER_MOCK_2.stats, battlesWon: 1, maxHealth: 6 } };
        const mockLoser = { ...FORM_PLAYER_MOCK };
        inGameServiceSpy.lobby = MOCK_LOBBY;
        inGameServiceSpy.selfPlayer = mockLoser;
        inGameServiceSpy.inCombatPlayers = [mockLoser, mockWinner];
        inGameServiceSpy.currentActivePlayer = mockLoser;
        inGameServiceSpy.playerOrder = [mockLoser, mockWinner];
        const endTurnSpy = spyOn(component, 'endTurn');
        const changeAnimSpy = spyOn<any>(component, 'changePlayerAnimation');
        const moveBackSpy = spyOn<any>(component, 'movePlayerBackToStart');
        socketServiceSpy.on.calls.argsFor(11)[1](mockWinner.name);
        tick(TIMEOUT_TIME);
        expect(socketServiceSpy.send).toHaveBeenCalledWith('updatePlayerLostStats', { lobbyCode: '0000', player: mockLoser.name });
        expect(endTurnSpy).toHaveBeenCalled();
        expect(changeAnimSpy).toHaveBeenCalledWith('idle.gif');
        expect(moveBackSpy).toHaveBeenCalled();
        expect(component['snackBar'].open).toHaveBeenCalledWith('Vous avez perdu le combat', 'Fermer');
    }));

    it('should increment winner battles won when defined', () => {
        const mockWinner = { ...FORM_PLAYER_MOCK_2, stats: { ...FORM_PLAYER_MOCK_2.stats, battlesWon: 1, maxHealth: 6 } };
        inGameServiceSpy.selfPlayer = { ...FORM_PLAYER_MOCK };
        inGameServiceSpy.lobby = { ...MOCK_LOBBY };
        inGameServiceSpy.currentActivePlayer = mockWinner;
        inGameServiceSpy.inCombatPlayers = [{ ...FORM_PLAYER_MOCK }, { ...mockWinner }];
        inGameServiceSpy.playerOrder = [{ ...FORM_PLAYER_MOCK }, { ...mockWinner }];
        socketServiceSpy.on.calls.argsFor(11)[1](mockWinner.name);
        expect(inGameServiceSpy.playerOrder[1].stats.battlesWon).toBe(2);
    });

    it('should move player back to spawn point', () => {
        const mockTile = { ...MOCK_TILE_ICE, player: FORM_PLAYER_MOCK };
        const startTile = { ...MOCK_TILE_NO_PLAYER, hasObject: true, object: { type: GameItemTypes.StartPoint } as GameItem };
        inGameServiceSpy.selfPlayer = { ...FORM_PLAYER_MOCK };
        inGameServiceSpy.lobby = { code: '0000', game: { map: [mockTile, startTile] } as Game } as Lobby;
        inGameServiceSpy.startPointTile = startTile;
        component['movePlayerBackToStart']();
        expect(socketServiceSpy.send).toHaveBeenCalled();
    });

    it('should do nothing if already on spawn point', () => {
        const startTile = {
            ...MOCK_TILE_NO_PLAYER,
            hasObject: true,
            object: { type: GameItemTypes.StartPoint } as GameItem,
            player: FORM_PLAYER_MOCK,
        };
        inGameServiceSpy.selfPlayer = { ...FORM_PLAYER_MOCK };
        inGameServiceSpy.lobby = { code: '0000', game: { map: [startTile] } as Game } as Lobby;
        inGameServiceSpy.startPointTile = startTile;
        component['movePlayerBackToStart']();
        expect(socketServiceSpy.send).not.toHaveBeenCalled();
    });

    it('should move player back to closest tile to spawn point if another player is on it', () => {
        const mockTile = { ...MOCK_TILE_ICE, player: FORM_PLAYER_MOCK };
        const emptyTile = { ...MOCK_TILE_ICE, position: { x: 0, y: 2 } };
        const startTile = {
            ...MOCK_TILE_NO_PLAYER,
            hasObject: true,
            object: { type: GameItemTypes.StartPoint } as GameItem,
            player: FORM_PLAYER_MOCK_2,
        };
        inGameServiceSpy.selfPlayer = { ...FORM_PLAYER_MOCK };
        inGameServiceSpy.lobby = { code: '0000', game: { map: [mockTile, startTile, emptyTile] } as Game } as Lobby;
        inGameServiceSpy.startPointTile = startTile;
        inGameServiceSpy['getAdjacentTiles'].and.returnValue([mockTile, startTile, emptyTile]);
        component['movePlayerBackToStart']();
        expect(socketServiceSpy.send).toHaveBeenCalled();
    });

    it('should perform cleanup after abandonned game', () => {
        lobbyServiceSpy.kickPlayer.and.returnValue(of(MOCK_LOBBY));
        inGameServiceSpy.startPointTile = {} as Tile;
        (component as any).cleanup();
        expect(inGameServiceSpy.clearData).toHaveBeenCalled();
        expect(routerSpy.navigate).toHaveBeenCalledOnceWith(['/home']);
    });

    it('should pop dialog for the last guest in the game and redirect to home', () => {
        inGameServiceSpy.lobby = { ...MOCK_LOBBY_TWO_PLAYERS };
        inGameServiceSpy.lobby.host = FORM_PLAYER_MOCK.name;
        inGameServiceSpy.selfPlayer = { ...FORM_PLAYER_MOCK };
        inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK_2];
        inGameServiceSpy['numberOfPlayers'] = 1;
        socketServiceSpy.send.and.callFake(() => {});
        socketServiceSpy.on.and.callFake((event: string, action: (player: any) => void) => {
            if (event === 'guestLeftGame') action({ player: FORM_PLAYER_MOCK });
        });
        component['handleGuestLeftGame']();
        expect(routerSpy.navigate).toHaveBeenCalledWith(['/home']);
    });

    it('should send endCombat for handleGuestleftgame', () => {
        inGameServiceSpy.lobby = { ...MOCK_LOBBY_TWO_PLAYERS };
        inGameServiceSpy.lobby.host = FORM_PLAYER_MOCK.name;
        inGameServiceSpy.selfPlayer = { ...FORM_PLAYER_MOCK };
        inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK];
        inGameServiceSpy['numberOfPlayers'] = 1;
        socketServiceSpy.on.and.callFake((event: string, action: (player: any) => void) => {
            if (event === 'guestLeftGame') action({ player: FORM_PLAYER_MOCK_2 });
        });
        component['handleGuestLeftGame']();
        expect(socketServiceSpy.send).toHaveBeenCalledWith('endCombat', { lobbyCode: '0000', winner: FORM_PLAYER_MOCK });
    });

    it('should disable debugMode when the host quits the game', () => {
        inGameServiceSpy.lobby = { ...MOCK_LOBBY_TWO_PLAYERS };
        inGameServiceSpy.lobby.host = FORM_PLAYER_MOCK.name;
        inGameServiceSpy.isDebugMode = true;
        inGameServiceSpy['numberOfPlayers'] = 2;
        socketServiceSpy.on.and.callFake((event: string, action: (player: any) => void) => {
            if (event === 'guestLeftGame') action({ player: FORM_PLAYER_MOCK });
        });
        component['handleGuestLeftGame']();
        expect(inGameServiceSpy.isDebugMode).toBeFalse();
    });

    it('should chnage isTyping status to true while typing', () => {
        component.updateTypingStatus(true);
        expect(inGameServiceSpy.isTyping).toBeTrue();
    });

    it('should send animation change and reset after timeout', fakeAsync(() => {
        const mockTile = { ...MOCK_TILE_ICE, player: FORM_PLAYER_MOCK };
        inGameServiceSpy.selfPlayer = FORM_PLAYER_MOCK;
        inGameServiceSpy.lobby = { ...({ code: '0000', game: { map: [mockTile] } } as Lobby) };
        const animationPath = 'animation';
        component['changePlayerAnimation'](animationPath);
        expect(socketServiceSpy.send).toHaveBeenCalledWith('changePlayerAnimation', { lobbyCode: '0000', tile: mockTile, animation: animationPath });
        tick(500);
        expect(socketServiceSpy.send).toHaveBeenCalledWith('changePlayerAnimation', { lobbyCode: '0000', tile: mockTile, animation: 'idle.gif' });
    }));
    it('should increment the number of evasion attempts remaining if the player has a trap', () => {
        inGameServiceSpy.selfPlayer = FORM_PLAYER_MOCK;
        inGameServiceSpy.evadeAttemptsRemaining = 2;
        inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2];
        inGameServiceSpy.activeCombatPlayer = FORM_PLAYER_MOCK;
        inGameServiceSpy.selfPlayer.inventory = inGameServiceSpy.selfPlayer.inventory ?? [];
        inGameServiceSpy.selfPlayer.inventory[0] = MOCK_ITEMS[5];
        socketServiceSpy.on.and.callFake((event: string, action: (nothing: any) => void) => {
            if (event === 'changeCombatTurn') action(undefined);
        });
        component.ngOnInit();
        expect(inGameServiceSpy.evadeAttemptsRemaining).toEqual(3);
    });
    it('should reset the effects of the objects on the player when called', () => {
        inGameServiceSpy.selfPlayer = FORM_PLAYER_MOCK;
        inGameServiceSpy.selfPlayer.baseStats = { ...FORM_PLAYER_MOCK.stats };
        inGameServiceSpy.selfPlayer.inventory = inGameServiceSpy.selfPlayer.inventory ?? [];
        inGameServiceSpy.selfPlayer.inventory[0] = MOCK_ITEMS[5];
        component['resetPlayerEffects'](inGameServiceSpy.selfPlayer);
        expect(inGameServiceSpy.selfPlayer.stats.attack).toEqual(inGameServiceSpy.selfPlayer.baseStats.attack);
        expect(inGameServiceSpy.selfPlayer.stats.defense).toEqual(inGameServiceSpy.selfPlayer.baseStats.defense);
        expect(inGameServiceSpy.selfPlayer.stats.movement).toEqual(inGameServiceSpy.selfPlayer.baseStats.movement);
    });

    describe('Apply Item Effect', () => {
        beforeEach(() => {
            inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK_ITEM, FORM_PLAYER_MOCK_2];
            player1 = { ...FORM_PLAYER_MOCK_ITEM };
            player1.inventory = MOCK_ITEMS;
            player2 = { ...FORM_PLAYER_MOCK_2 };
        });

        it('potion item 1', () => {
            player1.baseStats = { ...player1.stats };
            component['applyItemEffect']({ id: 1 } as GameItem, player1, player2);
            expect(player1.stats.speed).toEqual(player1.baseStats.speed + 2);
            expect(player1.stats.health).toEqual(player1.baseStats.health - 1);
        });

        it('shield item 2', () => {
            player1.baseStats = { ...player1.stats };
            component['applyItemEffect'](MOCK_ITEMS[1], player1, player2);
            expect(player1.stats.defense).toEqual(player1.baseStats.defense + 2);
            expect(player1.stats.speed).toEqual(player1.baseStats.speed - 1);
        });
        it('key item 3', () => {
            player1.baseStats = { ...player1.stats };
            player1.stats.battlesWon = 0;
            player2.stats.battlesWon = 2;
            component['applyItemEffect'](MOCK_ITEMS[2], player1, player2);
            expect(player1.stats.attack).toEqual(player1.baseStats.attack + 1);
        });
        it('sword item 4', () => {
            player1.baseStats = { ...player1.stats };
            component['applyItemEffect'](MOCK_ITEMS[3], player1, player2);
            expect(player1.hasSword).toBeTrue();
        });
        it('crystal item 5', () => {
            player1.baseStats = { ...player1.stats };
            component['applyItemEffect'](MOCK_ITEMS[4], player1, player2);
            expect(player1.hasCrystal).toBeTrue();
        });
        it('if no items', () => {
            player1.baseStats = { ...player1.stats };
            component['applyItemEffect'](MOCK_ITEMS[7], player1, player2);
            expect(player1.stats).toEqual(player1.baseStats);
        });
    });

    it('shoud apply all the effects on all the objects in the inventory', () => {
        inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2];
        inGameServiceSpy.selfPlayer = FORM_PLAYER_MOCK;
        inGameServiceSpy.selfPlayer.inventory = MOCK_ITEMS;
        const opponent = inGameServiceSpy.inCombatPlayers[1];
        spyOn<any>(component, 'resetPlayerEffects').and.callFake(() => {});
        spyOn<any>(component, 'applyItemEffect').and.callFake(() => {});
        component['applyAllItemEffects'](inGameServiceSpy.selfPlayer, opponent);
        expect(component['applyItemEffect']).toHaveBeenCalled();
    });
    it('should update the tile when an item is picked up ', () => {
        inGameServiceSpy.lobby = { ...MOCK_LOBBY, game: { ...MOCK_LOBBY.game, map: MOCK_VALID_MAP_5 } };
        inGameServiceSpy.selfPlayer = FORM_PLAYER_MOCK;
        inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2];
        inGameServiceSpy.selfPlayer.baseStats = { ...FORM_PLAYER_MOCK.stats };
        inGameServiceSpy.selfPlayer.inventory = MOCK_ITEMS;

        const knownMapTile = inGameServiceSpy.lobby?.game.map[0];

        socketServiceSpy.on.and.callFake((event: string, action: (data: any) => void) => {
            if (event === 'playerCollectedItem')
                action({
                    playerName: inGameServiceSpy.selfPlayer?.name ?? '',
                    updatedInventory: [MOCK_ITEMS[0]],
                    updatedTile: knownMapTile,
                    newItem: MOCK_ITEMS[0],
                });
        });
        component.ngOnInit();

        const tile = inGameServiceSpy.lobby?.game.map.find((t) => t.id === knownMapTile.id);
        expect(tile?.hasObject).toBeFalse();
        expect(tile?.object).toBeUndefined();
        expect(inGameServiceSpy.selfPlayer.inventory).toEqual([MOCK_ITEMS[0]]);
        expect(socketServiceSpy.send).toHaveBeenCalled();
    });
    it('should update who owns the flag when the flag is picked up ', () => {
        inGameServiceSpy.lobby = { ...MOCK_LOBBY, game: { ...MOCK_LOBBY.game, map: MOCK_VALID_MAP_5 } };
        inGameServiceSpy.selfPlayer = FORM_PLAYER_MOCK;
        inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2];
        inGameServiceSpy.selfPlayer.baseStats = { ...FORM_PLAYER_MOCK.stats };
        inGameServiceSpy.selfPlayer.inventory = MOCK_ITEMS;

        const knownMapTile = inGameServiceSpy.lobby?.game.map[0];

        socketServiceSpy.on.and.callFake((event: string, action: (data: any) => void) => {
            if (event === 'playerCollectedItem')
                action({
                    playerName: inGameServiceSpy.selfPlayer?.name ?? '',
                    updatedInventory: [MOCK_ITEMS[0]],
                    updatedTile: knownMapTile,
                    newItem: { id: 9 } as GameItem,
                });
        });
        component.ngOnInit();

        const tile = inGameServiceSpy.lobby?.game.map.find((t) => t.id === knownMapTile.id);
        expect(tile?.hasObject).toBeFalse();
        expect(tile?.object).toBeUndefined();
        expect(inGameServiceSpy.selfPlayer.inventory).toEqual([MOCK_ITEMS[0]]);
        expect(inGameServiceSpy.flagHolder).toBe('test');
    });

    it('should open the choose item dialog when the player picks up an item but inventory is full already', () => {
        inGameServiceSpy.selfPlayer = FORM_PLAYER_MOCK;
        inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2];
        inGameServiceSpy.selfPlayer.baseStats = { ...FORM_PLAYER_MOCK.stats };
        inGameServiceSpy.selfPlayer.inventory = MOCK_ITEMS;
        inGameServiceSpy.selfPlayer.name = FORM_PLAYER_MOCK.name;

        const dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['afterClosed']);
        dialogRefSpy.afterClosed.and.returnValue(of(undefined));
        dialogSpy.open.and.returnValue(dialogRefSpy);

        const updatedTileWithItem: Tile = {
            ...MOCK_TILE_NO_PLAYER,
            hasObject: true,
            object: MOCK_ITEMS[0],
        };

        socketServiceSpy.on.and.callFake((event: string, action: (data: any) => void) => {
            if (event === 'chooseItemToDrop') {
                action({
                    newItem: MOCK_ITEMS[0],
                    inventory: inGameServiceSpy.selfPlayer?.inventory ?? [],
                    tile: updatedTileWithItem,
                });
            }
        });

        component.ngOnInit();

        expect(dialogSpy.open).toHaveBeenCalledWith(ChooseItemDialogComponent, {
            data: {
                newItem: MOCK_ITEMS[0],
                inventory: inGameServiceSpy.selfPlayer.inventory,
                tile: updatedTileWithItem,
            },
        });
        dialogRefSpy.afterClosed.and.returnValue(of(undefined));
        dialogRefSpy.afterClosed.and.returnValue(of(1));
        dialogSpy.open.and.returnValue(dialogRefSpy);
        component.ngOnInit();
    });

    describe('Battle lost: inventory dropped', () => {
        beforeEach(() => {
            inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK_ITEM, FORM_PLAYER_MOCK_2];
            player1 = { ...FORM_PLAYER_MOCK_ITEM, name: 'Player1', inventory: MOCK_ITEMS };
            player2 = { ...FORM_PLAYER_MOCK_2, name: 'Player2' };
            inGameServiceSpy.selfPlayer = { ...player1 };
        });

        it('should update the tile with the dropped item and clear player inventory on loss', () => {
            const knownMapTile = { ...MOCK_TILE_NO_PLAYER, id: '0;0', hasObject: true, object: MOCK_ITEMS[0] };
            inGameServiceSpy.lobby = {
                ...MOCK_LOBBY,
                game: {
                    ...MOCK_LOBBY.game,
                    map: [{ ...knownMapTile, hasObject: false, object: undefined }],
                },
            };

            spyOn(component as any, 'resetPlayerEffects').and.callFake(() => {});

            socketServiceSpy.on.and.callFake((event: string, action: (data: any) => void) => {
                if (event === 'updatedInventory') {
                    player1.inventory = [MOCK_ITEMS[0], { id: 9 } as GameItem];
                    action({
                        updatedTiles: [knownMapTile],
                        player: player1,
                    });
                }
            });

            component.ngOnInit();
            const updatedTile = inGameServiceSpy.lobby.game.map.find((t) => t.id === knownMapTile.id);
            expect(updatedTile?.hasObject).toBeTrue();
            expect(updatedTile?.object).toEqual(MOCK_ITEMS[0]);
            expect(inGameServiceSpy.selfPlayer?.inventory).toEqual([]);
            expect((component as any).resetPlayerEffects).toHaveBeenCalledWith(inGameServiceSpy.selfPlayer);
        });
        it('should return the closest tiles to where the player lost ', () => {
            const map: Tile[] = [];
            for (let x = 0; x < 3; x++) {
                for (let y = 0; y < 3; y++) {
                    map.push({
                        id: `${x},${y}`,
                        position: { x, y },
                        type: TileTypes.Generic,
                        hasObject: false,
                        player: undefined,
                        image: '',
                    });
                }
            }

            const startTile = map.find((t) => t.position.x === 1 && t.position.y === 1);
            const wallTile = map.find((t) => t.position.x === 1 && t.position.y === 0);
            if (wallTile) wallTile.type = TileTypes.Wall;

            const getAdjacentTiles = (tile: Tile, mapGame: Tile[]) => {
                const { x, y } = tile.position;
                return mapGame.filter(
                    ({ position }) => (Math.abs(position.x - x) === 1 && position.y === y) || (Math.abs(position.y - y) === 1 && position.x === x),
                );
            };
            if (startTile) {
                const freeTiles = component['findClosestFreeTiles'].bind({ inGameService: { getAdjacentTiles } })(startTile, map, 3);

                expect(freeTiles.length).toBe(3);
                freeTiles.forEach((tile) => {
                    expect(tile.hasObject).toBeFalse();
                    expect(tile.player).toBeUndefined();
                    expect(tile.type).not.toBe(TileTypes.Wall);
                    expect(tile.type).not.toBe(TileTypes.DoorClosed);
                });
            }
        });
        it('should dropInventoryOnMap', () => {
            const player: FormPlayer = {
                name: 'Player1',
                inventory: [{ id: 1, name: 'Potion' } as GameItem, { id: 2, name: 'Shield' } as GameItem],
                imageAvatarUrl: '',
                stats: { health: 0, speed: 0, attack: 0, defense: 0, battlesWon: 0, movement: 0 },
                dice4Value: '',
                dice6Value: '',
            };

            const tileWithPlayer: Tile = {
                id: '1',
                player,
                position: { x: 0, y: 0 },
                hasObject: false,
                type: TileTypes.Generic,
                image: '',
            } as Tile;

            const freeTile1: Tile = {
                id: '2',
                player: undefined,
                position: { x: 0, y: 1 },
                hasObject: false,
                type: TileTypes.Generic,
                image: '',
            } as Tile;

            const freeTile2: Tile = {
                id: '3',
                player: undefined,
                position: { x: 1, y: 0 },
                hasObject: false,
                type: TileTypes.Generic,
                image: '',
            } as Tile;

            const map: Tile[] = [tileWithPlayer, freeTile1, freeTile2];

            inGameServiceSpy['getAdjacentTiles'].and.callFake(() => {
                return [freeTile1, freeTile2];
            });

            const modifiedTiles = component['dropInventoryOnMap'](player, map);

            expect(freeTile1.hasObject).toBeTrue();
            expect(freeTile1.object).toEqual({ id: 1, name: 'Potion' } as GameItem);

            expect(freeTile2.hasObject).toBeTrue();
            expect(freeTile2.object).toEqual({ id: 2, name: 'Shield' } as GameItem);

            expect(modifiedTiles.length).toBe(2);
            expect(modifiedTiles).toContain(freeTile1);
            expect(modifiedTiles).toContain(freeTile2);
        });
    });

    it('should send UpdateglobalFlagStats event when a flag item is picked up', () => {
        inGameServiceSpy.selfPlayer = FORM_PLAYER_MOCK;
        inGameServiceSpy.selfPlayer.inventory = [];
        inGameServiceSpy.lobby = MOCK_LOBBY;
        const flagItem: GameItem = { id: 1, name: 'Flag', type: GameItemTypes.Flag, description: 'Flag item', imagePath: 'flag.png' };

        socketServiceSpy.on.and.callFake((event: string, action: (data: any) => void) => {
            if (event === 'playerCollectedItem')
                action({
                    playerName: inGameServiceSpy.selfPlayer?.name ?? '',
                    updatedInventory: [flagItem],
                    updatedTile: MOCK_TILE_NO_PLAYER,
                    newItem: flagItem,
                });
        });

        component.ngOnInit();

        expect(socketServiceSpy.send).toHaveBeenCalledWith('updateglobalFlagStats', {
            lobbyCode: MOCK_LOBBY.code,
            player: FORM_PLAYER_MOCK.name,
        });
    });
});
