import { TestBed } from '@angular/core/testing';
import { NavigationStart } from '@angular/router';
import { PopupDialogComponent } from '@app/components/popup-dialog/popup-dialog.component';
import { Game } from '@common/game';
import { of, Subject, throwError } from 'rxjs';
import { GameDataFormService } from './game-data-form.service';
import { GameService } from '@app/services/game-services/game.service';
import { MapSize } from '@common/map-size';
import { GameMode } from '@common/game-mode';
import { FORM_PLAYER_MOCK } from '@app/constants/form-player-constants';

describe('GameDataFormService', () => {
    let service: GameDataFormService;
    let gameServiceSpy: jasmine.SpyObj<GameService>;
    let game: Game;

    beforeEach(() => {
        gameServiceSpy = jasmine.createSpyObj('GameService', [
            'validateMap',
            'deleteGame',
            'addGame',
            'updateGameVisibilityById',
            'getGameById',
            'getGameValidity',
            'getGames',
        ]);

        TestBed.overrideProvider(GameService, { useValue: gameServiceSpy });

        game = {
            id: '123',
            name: 'test',
            size: MapSize.SMALL,
            mode: GameMode.CTF,
            description: '',
            imageUrl: '',
            lastModified: new Date(),
            isVisible: true,
            nStartPoints: 0,
            map: [],
        };

        service = TestBed.inject(GameDataFormService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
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
        service.formInfo = FORM_PLAYER_MOCK;
        expect(service.isGameAndFormValid()).toBeFalse();
    });

    it('method isGameAndFormValid should return false if formInfo attribute is null', () => {
        service.selectedGame = game;
        expect(service.isGameAndFormValid()).toBeFalse();
    });

    it('method isGameAndFormValid should return true if selectedGame and formInfo attributes are valid', () => {
        service.formInfo = FORM_PLAYER_MOCK;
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

    it('should return true if getGameValidity is valid', async () => {
        service.selectedGame = game;
        gameServiceSpy.getGameValidity.and.returnValue(of(true));
        const isAvailable = await service.isGameAvailable();
        expect(isAvailable).toBeTrue();
        expect(service.selectedGame).not.toBeNull();
    });

    it('should return false if getGameValidity returns false', async () => {
        service.selectedGame = game;
        service.isAdmin = true;
        gameServiceSpy.getGameValidity.and.returnValue(of(false));
        const isAvailable = await service.isGameAvailable();
        expect(isAvailable).toBeFalse();
        expect(service.selectedGame).toBeNull();
    });

    it('should handle error when deleteGame request was not succesful', () => {
        const errorMessage = 'Game not deleted';
        spyOn(service.dialog, 'open');
        service.selectedGame = game;
        gameServiceSpy.deleteGame.and.returnValue(throwError(() => new Error(errorMessage)));
        service.deleteSelectedGame();
        expect(service.dialog.open).toHaveBeenCalledWith(PopupDialogComponent, { data: 'Le jeu a déjà été supprimé' });
    });

    it('should clear selected game and emit reload event if game is successfully deleted', () => {
        service.selectedGame = game;
        gameServiceSpy.deleteGame.and.returnValue(of(undefined));
        spyOn(service.reloadEvent, 'emit');
        service.deleteSelectedGame();
        expect(service.reloadEvent.emit).toHaveBeenCalled();
        expect(service.selectedGame).toBeNull();
    });
    /* eslint-disable @typescript-eslint/no-explicit-any */ // Pour test event
    it('should call clearStoredData on NavigationStart event', () => {
        spyOn(service, 'clearStoredData');
        const eventsSubject = service['router'].events as Subject<any>;
        eventsSubject.next(new NavigationStart(0, '/game'));
        expect(service.clearStoredData).toHaveBeenCalled();
    });
});
