import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GameListComponent } from './game-list.component';
import { GameService } from '@app/services/game-services/game.service';
import { GameDataFormService } from '@app/services/game-data-form.service';
import { of, throwError } from 'rxjs';
import { Game, MapSize } from '@app/interfaces/game';
import { EventEmitter } from '@angular/core';

describe('GameListComponent', () => {
    let component: GameListComponent;
    let fixture: ComponentFixture<GameListComponent>;
    let gameServiceMock: jasmine.SpyObj<GameService>;
    let gameDataFormServiceMock: Partial<GameDataFormService>;

    beforeEach(async () => {
        gameServiceMock = jasmine.createSpyObj('GameService', ['getGames']);
        gameDataFormServiceMock = { reloadEvent: new EventEmitter<void>(), isAdmin: false };

        await TestBed.configureTestingModule({
            imports: [GameListComponent],
            providers: [
                { provide: GameService, useValue: gameServiceMock },
                { provide: GameDataFormService, useValue: gameDataFormServiceMock },
            ],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(GameListComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should load game list on init', () => {
        const mockGames: Game[] = [{
                id: '1',
                name: 'testGame',
                size: MapSize.SMALL,
                mode: 'classique',
                description: 'test',
                imageUrl: "",
                lastModified: new Date(),
                isVisible: true,
                nStartPoints: 0,
                map: [],
            }];
        gameServiceMock.getGames.and.returnValue(of(mockGames));

        component.ngOnInit();

        expect(gameServiceMock.getGames).toHaveBeenCalledWith(false);
        expect(component.games).toEqual(mockGames);
    });

    it('should handle errors when loading games', () => {
        const errorMessage = 'Error loading games';
        gameServiceMock.getGames.and.returnValue(throwError(() => new Error(errorMessage)));

        component.loadGameList();

        expect(component.error).toBe(errorMessage);
    });

    it('should reload game list on event trigger', () => {
        spyOn(component, 'loadGameList');

        gameDataFormServiceMock.reloadEvent?.emit();

        expect(component.loadGameList).toHaveBeenCalled();
    });
})
