/* eslint-disable @typescript-eslint/no-magic-numbers */ // Pour le degat infligé
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { TileInfoDialogComponent } from '@app/components/tile-info-dialog/tile-info-dialog.component';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { ObjectToolbarService } from '@app/services/object-toolbar-services/object-toolbar.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { DEFAULT_MAX_HEALTH, FADE_OUT_DAMAGE } from '@common/constants/constants';
import { FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2 } from '@common/constants/form-player-constants';
import { TileTypes } from '@common/enums/tile-type';
import { Tile } from '@common/interfaces/tile';
import { ViewOnlyTileComponent } from './view-only-tile.component';

describe('ViewOnlyTileComponent', () => {
    let component: ViewOnlyTileComponent;
    let fixture: ComponentFixture<ViewOnlyTileComponent>;
    let dialogSpy: jasmine.SpyObj<MatDialog>;
    let socketClientServiceSpy: jasmine.SpyObj<SocketClientService>;
    let inGameServiceSpy: jasmine.SpyObj<InGameService>;
    let objectToolbarServiceSpy: jasmine.SpyObj<ObjectToolbarService>;

    const mockTile: Tile = { image: '' } as Tile;
    beforeEach(async () => {
        dialogSpy = jasmine.createSpyObj('MatDialog', ['open']);
        socketClientServiceSpy = jasmine.createSpyObj('SocketClientService', ['on', 'off']);
        inGameServiceSpy = jasmine.createSpyObj('InGameService', ['']);
        objectToolbarServiceSpy = jasmine.createSpyObj('ObjectToolbarService', ['']);

        await TestBed.configureTestingModule({
            imports: [ViewOnlyTileComponent],
            providers: [
                { provide: MatDialog, useValue: dialogSpy },
                { provide: SocketClientService, useValue: socketClientServiceSpy },
                { provide: InGameService, useValue: inGameServiceSpy },
                { provide: ObjectToolbarService, useValue: objectToolbarServiceSpy },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(ViewOnlyTileComponent);
        component = fixture.componentInstance;
        component.tile = mockTile;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should emit rightClick event when right-clicked', () => {
        spyOn(component.rightClick, 'emit');
        const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
        component.onRightClick(event);
        expect(component.rightClick.emit).toHaveBeenCalledWith(mockTile);
    });

    it('should open the dialog with the correct tile data when openInfoDialog is called', () => {
        component.openInfoDialog();
        expect(dialogSpy.open).toHaveBeenCalledWith(TileInfoDialogComponent, {
            data: component.tile,
        });
    });

    describe('Getters', () => {
        it('should return isInBattle correctly', () => {
            inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2];
            inGameServiceSpy.selfPlayer = FORM_PLAYER_MOCK;
            component.tile = { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0', player: FORM_PLAYER_MOCK };
            expect(component.isInBattle).toBeTrue();
        });

        it('should return isInBattle false if selfplayer not on the tile', () => {
            inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK];
            inGameServiceSpy.selfPlayer = FORM_PLAYER_MOCK_2;
            component.tile = {
                type: TileTypes.Generic,
                position: { x: 0, y: 0 },
                hasObject: false,
                image: '',
                id: '0;0',
                player: FORM_PLAYER_MOCK_2,
            };
            expect(component.isInBattle).toBeFalse();
        });

        it('should return isInBattle false if no player on tile', () => {
            inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK];
            component.tile = { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' };
            expect(component.isInBattle).toBeFalse();
        });

        it('should return self healthValue correctly', () => {
            inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK];
            inGameServiceSpy.selfPlayer = FORM_PLAYER_MOCK;
            component.tile = { player: FORM_PLAYER_MOCK } as Tile;
            expect(component.healthValue).toEqual(FORM_PLAYER_MOCK.stats.health);
        });

        it('should return opponent healthValue correctly', () => {
            inGameServiceSpy.selfPlayer = FORM_PLAYER_MOCK;
            const opponent = { ...FORM_PLAYER_MOCK_2, stats: { ...FORM_PLAYER_MOCK_2.stats, health: 2 } };
            inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK, opponent];
            component.tile = { player: opponent } as Tile;
            expect(component.healthValue).toEqual(opponent.stats.health);
        });

        /* eslint-disable  @typescript-eslint/no-explicit-any */ // Pour tester le comportement tu code si health est undefined
        it('should return self healthValue falsy correctly', () => {
            const mockSelf = { ...FORM_PLAYER_MOCK_2, stats: { ...FORM_PLAYER_MOCK_2.stats, health: undefined } };
            inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK, mockSelf as any];
            inGameServiceSpy.selfPlayer = mockSelf as any;
            component.tile = { player: mockSelf as any } as Tile;
            expect(component.healthValue).toEqual(0);
        });

        it('should return opponent healthValue falsy correctly', () => {
            inGameServiceSpy.selfPlayer = FORM_PLAYER_MOCK;
            const opponent = { ...FORM_PLAYER_MOCK_2, stats: { ...FORM_PLAYER_MOCK_2.stats, health: undefined } };
            inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK, opponent as any];
            component.tile = { player: opponent as any } as Tile;
            expect(component.healthValue).toEqual(0);
        });

        it('should return self maxHealthValue correctly', () => {
            inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK];
            inGameServiceSpy.selfPlayer = FORM_PLAYER_MOCK_2;
            component.tile = { player: FORM_PLAYER_MOCK } as Tile;
            expect(component.maxHealthValue).toEqual(DEFAULT_MAX_HEALTH);
        });

        it('should return self maxHealthValue correctly', () => {
            const mockSelf = { ...FORM_PLAYER_MOCK_2, stats: { ...FORM_PLAYER_MOCK_2.stats, maxHealth: 6 } };
            inGameServiceSpy.inCombatPlayers = [FORM_PLAYER_MOCK, mockSelf];
            inGameServiceSpy.selfPlayer = mockSelf;
            component.tile = { player: mockSelf } as Tile;
            expect(component.maxHealthValue).toEqual(mockSelf.stats.maxHealth);
        });

        it('should handle damageResult event and reset after delay', fakeAsync(() => {
            const damageResult = {
                damage: 3,
                defender: FORM_PLAYER_MOCK,
            };
            component.tile = { player: FORM_PLAYER_MOCK } as Tile;

            const callback = socketClientServiceSpy.on.calls.argsFor(0)[1];
            callback(damageResult);

            expect(component.damageDealt).toBe(3);
            tick(FADE_OUT_DAMAGE);
            expect(component.damageDealt).toBeNull();
        }));
        it('should check if self is in redTeam', () => {
            inGameServiceSpy.redTeam = [FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2];
            const FORM_PLAYER_MOCK_3 = { ...FORM_PLAYER_MOCK, name: 'aaa' };
            expect(component.isRedTeam(FORM_PLAYER_MOCK)).toBeTrue();
            expect(component.isRedTeam(FORM_PLAYER_MOCK_2)).toBeTrue();
            expect(component.isRedTeam(FORM_PLAYER_MOCK_3)).toBeFalse();
        });
        it('should check if self is in blueTeam', () => {
            inGameServiceSpy.blueTeam = [FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2];
            const FORM_PLAYER_MOCK_3 = { ...FORM_PLAYER_MOCK, name: 'aaa' };
            expect(component.isBlueTeam(FORM_PLAYER_MOCK)).toBeTrue();
            expect(component.isBlueTeam(FORM_PLAYER_MOCK_2)).toBeTrue();
            expect(component.isBlueTeam(FORM_PLAYER_MOCK_3)).toBeFalse();
        });
    });
});
