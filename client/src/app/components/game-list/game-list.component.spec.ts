import { Component, EventEmitter } from '@angular/core';
import { ComponentFixture, MetadataOverride, TestBed } from '@angular/core/testing';
import { GameComponent } from '@app/components/game/game.component';
import { Game } from '@app/interfaces/game';
import { GameDataFormService } from '@app/services/game-data-form-services/game-data-form.service';
import { GameService } from '@app/services/game-services/game.service';
import { of, throwError } from 'rxjs';
import { GameListComponent } from './game-list.component';
import SpyObj = jasmine.SpyObj;

const COMPONENT_GAME_LENGTH = 3;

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

    const game = {} as Game;

    const games = [game, game, game];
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
        gameServiceSpy.getGames.and.returnValue(of(games));
        gameDataFormServiceSpy.reloadEvent = new EventEmitter<void>();

        TestBed.overrideProvider(GameService, { useValue: gameServiceSpy });
        TestBed.overrideProvider(GameDataFormService, { useValue: gameDataFormServiceSpy });

        fixture = TestBed.createComponent(GameListComponent);
        component = fixture.debugElement.componentInstance;

        fixture.detectChanges();
    });

    it('should create without dependencies', () => {
        expect(component).toBeTruthy();
    });
    it('should reload gamelist when ngOnChanges hook is called', () => {
        spyOn(component, 'loadGameList');
        component.ngOnChanges();
        expect(component.loadGameList).toHaveBeenCalled();
        expect(component.games.length).toBe(COMPONENT_GAME_LENGTH);
    });
    it('should get error message within self when error occurs', () => {
        gameServiceSpy.getGames.and.returnValue(throwError(() => new Error('error')));
        component.loadGameList();
        expect(component.error?.toString()).toBe('Error: error');
    });
    it('should load gameList when reloadEvent is emitted', () => {
        spyOn(component, 'loadGameList');
        gameDataFormServiceSpy.reloadEvent.emit();
        expect(component.loadGameList).toHaveBeenCalled();
    });
});
