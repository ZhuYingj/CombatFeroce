import { Component, EventEmitter } from '@angular/core';
import { ComponentFixture, MetadataOverride, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { GameComponent } from '@app/components/game/game.component';
import { EditGameService } from '@app/services/edit-game-services/edit-game.service';
import { GameDataFormService } from '@app/services/game-data-form-services/game-data-form.service';
import { GameService } from '@app/services/game-services/game.service';
import { Game } from '@common/interfaces/game';
import { of, throwError } from 'rxjs';
import { GameListComponent } from './game-list.component';
import SpyObj = jasmine.SpyObj;
/* eslint-disable @typescript-eslint/no-explicit-any */ // Pour les methodes privées

@Component({
    selector: 'app-game',
    standalone: true,
    template: '',
})
class MockGameComponent {}

describe('GameListComponent', () => {
    let component: GameListComponent;
    let fixture: ComponentFixture<GameListComponent>;
    let gameServiceSpy: SpyObj<GameService>;
    let gameDataFormServiceSpy: SpyObj<GameDataFormService>;
    let editGameServiceSpy: SpyObj<EditGameService>;
    let dialogSpy: SpyObj<MatDialog>;

    const game = {} as Game;
    const games = [game, game, game].map((gameInstance, index) => {
        const newGame = { ...gameInstance };
        newGame.id = index.toString();
        return newGame;
    });

    beforeEach(async () => {
        const overrideInfo: MetadataOverride<Component> = {
            add: { imports: [MockGameComponent] },
            remove: { imports: [GameComponent] },
        };
        TestBed.overrideComponent(GameListComponent, overrideInfo);
        await TestBed.configureTestingModule({
            imports: [GameListComponent],
        }).compileComponents();
    });

    beforeEach(() => {
        gameServiceSpy = jasmine.createSpyObj('GameService', ['getGames']);
        gameDataFormServiceSpy = jasmine.createSpyObj('GameDataFormService', ['']);
        editGameServiceSpy = jasmine.createSpyObj('EditGameService', ['']);
        dialogSpy = jasmine.createSpyObj('MatDialog', ['open']);
        gameServiceSpy.getGames.and.returnValue(of(games));
        gameDataFormServiceSpy.reloadEvent = new EventEmitter<void>();
        editGameServiceSpy.gameSaved = new EventEmitter<void>();

        TestBed.overrideProvider(GameService, { useValue: gameServiceSpy });
        TestBed.overrideProvider(GameDataFormService, { useValue: gameDataFormServiceSpy });
        TestBed.overrideProvider(EditGameService, { useValue: editGameServiceSpy });
        TestBed.overrideProvider(MatDialog, { useValue: dialogSpy });

        fixture = TestBed.createComponent(GameListComponent);
        component = fixture.debugElement.componentInstance;

        fixture.detectChanges();
    });

    it('should create without dependencies', () => {
        expect(component).toBeTruthy();
    });

    it('should load game list on initialization', () => {
        expect(component.games.length).toBe(games.length);
    });

    it('should handle error when loading game list', () => {
        const mockErrorMessage = 'Erreur';
        gameServiceSpy.getGames.and.returnValue(throwError(() => ({ error: { message: mockErrorMessage } })));
        component['loadGameList']();
        fixture.detectChanges();
        expect(component['dialog'].open).toHaveBeenCalled();
    });

    it('should reload game list when reloadEvent is emitted', () => {
        spyOn<unknown>(component, 'loadGameList');
        gameDataFormServiceSpy.reloadEvent.emit();
        expect(component['loadGameList']).toHaveBeenCalled();
    });

    it('should reload game list when gameSaved event is emitted', () => {
        spyOn<unknown>(component, 'loadGameList');
        editGameServiceSpy.gameSaved.emit();
        expect(component['loadGameList']).toHaveBeenCalled();
    });

    it('should update games input', () => {
        component.games = games;
        fixture.detectChanges();
        expect(component.games).toBe(games);
    });
});
