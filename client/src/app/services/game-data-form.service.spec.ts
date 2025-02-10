import { TestBed } from '@angular/core/testing';

import { GameDataFormService } from './game-data-form.service';
import { GameService } from './game-services/game.service';
import { FormPlayer } from '@app/interfaces/form-player';
import { Game, Size } from '@app/interfaces/game';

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
            size: Size.SMALL,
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

});