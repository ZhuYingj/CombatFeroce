import { TestBed } from '@angular/core/testing';

import { FormPlayer } from '@app/interfaces/form-player';
import { Game, MapSize } from '@app/interfaces/game';
import { of } from 'rxjs';
import { GameDataFormService } from './game-data-form.service';
import { GameService } from './game-services/game.service';

describe('GameDataFormService', () => {
    let service: GameDataFormService;
    let gameServiceSpy : jasmine.SpyObj<GameService>;
    let formPlayer : FormPlayer;
    let game : Game;
    const DEFAULT_VALUE = 4;

    beforeEach(() => {
        gameServiceSpy = jasmine.createSpyObj('GameService', ['validateMap', 
            'deleteGame', 'addGame', 'updateGameVisibilityById',
            'getGameById', 'getGameValidity', 'getGames']);
            
        TestBed.overrideProvider(GameService, { useValue: gameServiceSpy });

        formPlayer = {
            name: "test",
            imageAvatarUrl: "",
            stats: {
                vie: DEFAULT_VALUE,
                rapidite: DEFAULT_VALUE,
                attaque: DEFAULT_VALUE,
                defense: DEFAULT_VALUE,
            },
            dice4Value: "attaque",
            dice6Value: "defense",
        }

        game = {
            id : "123",
            name : "test",
            size: MapSize.SMALL,
            mode : "CTF",
            description : "",
            imageUrl : "",
            lastModified : new Date(),
            isVisible : true,
            nStartPoints : 0,
            map : []
        };

        service = TestBed.inject(GameDataFormService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('selectedGame attribute should be null on clearSelectedGame method call', () => {
        service.clearSelectedGame();
        expect(service.selectedGame).toBeNull();
    });

    it('selectedGame and formInfo should be null and isAdmin should be false on clearStoredData method call', () => {
        service.clearStoredData();
        expect(service.selectedGame).toBeNull();
        expect(service.formInfo).toBeNull();
        expect(service.isAdmin).toBeFalse();
    });

    it('method isGameAndFormValid should return false if selectedGame and formInfo attributes are null', () => {
        expect(service.isGameAndFormValid()).toBeFalse();
    });

    it('method isGameAndFormValid should return false if selectedGame attribute is null', () => {
        service.formInfo = formPlayer;
        expect(service.isGameAndFormValid()).toBeFalse();
    });

    it('method isGameAndFormValid should return false if formInfo attribute is null', () => {
        service.selectedGame = game;
        expect(service.isGameAndFormValid()).toBeFalse();
    });

    it('method isGameAndFormValid should return true if selectedGame and formInfo attributes are valid', () => {
        service.formInfo = formPlayer;
        service.selectedGame = game;
        expect(service.isGameAndFormValid()).toBeTrue();
    });

    it('delete game method of gameService should not be called if selectedGame is null', () => {
        service.deleteSelectedGame();
        expect(gameServiceSpy.deleteGame).not.toHaveBeenCalled();
    });

    it('should return false if selectedGame is null', async () => {
        service.selectedGame = null;
        const isAvailable = await service.isGameAvailable();
        expect(isAvailable).toBeFalse();
    });

    it('should return false if getGameValidity throws an error', async () => {
        service.selectedGame = game;
        gameServiceSpy.getGameValidity.and.throwError('Error');
        const isAvailable = await service.isGameAvailable();
        expect(isAvailable).toBeFalse();
    });

    it('should emit reloadEvent and return true if getGameValidity returns true', async () => {
        service.selectedGame = game;
        gameServiceSpy.getGameValidity.and.returnValue(of(true));
        spyOn(service.reloadEvent, 'emit');
        const isAvailable = await service.isGameAvailable();
        expect(service.reloadEvent.emit).toHaveBeenCalled();
        expect(isAvailable).toBeTrue();
    });

    it('should call clearSelectedGame and return false if getGameValidity returns false', async () => {
        service.selectedGame = game;
        service.isAdmin = true;
        gameServiceSpy.getGameValidity.and.returnValue(of(false));
        spyOn(service.reloadEvent, 'emit');
        spyOn(service, 'clearSelectedGame');
        const isAvailable = await service.isGameAvailable();
        expect(isAvailable).toBeFalse();
        expect(service.reloadEvent.emit).toHaveBeenCalled();
        expect(service.clearSelectedGame).toHaveBeenCalled();
    });

});