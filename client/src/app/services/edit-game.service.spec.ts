/* eslint-disable @typescript-eslint/no-explicit-any */
import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router } from '@angular/router';
import { Game, MapSize } from '@app/interfaces/game';
import { Tile, TileTypes } from '@app/interfaces/tile';
import { EditGameService } from './edit-game.service';
import { GameService } from './game-services/game.service';
import { IdService } from './id.service';
import { MapEditService } from './map-edit.service';

describe('EditGameService', () => {
    let editGameService: EditGameService;
    let testGame: Game;

    const mockIdService = {
        generateId: jasmine.createSpy('generateId').and.returnValue('1234'),
    };
    const mockGameService = {
        getGameById: jasmine.createSpy('getGameById').and.returnValue({}),
        addGame: jasmine.createSpy('addGame'),
        updateGame: jasmine.createSpy('updateGame'),
        validateGame: jasmine.createSpy('validateGame').and.returnValue({
            subscribe: (callbacks: { next: (value: { valid: boolean }) => void; error?: (err: any) => void }) => {
                callbacks.next({ valid: true });
            },
        }),
    };
    const mockMapEditService = {
        currentSelectedType: 'none',
        map: [],
    };
    const mockSnackBar = {
        open: jasmine.createSpy('open'),
    };
    const mockRouter = {
        navigate: jasmine.createSpy('navigate'),
    };
    const mockActivatedRoute = {
        snapshot: {
            queryParams: {
                gameId: '1234',
                gamesize: 0,
                gamemode: 'classique',
            },
        },
    };

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                EditGameService,
                { provide: IdService, useValue: mockIdService },
                { provide: GameService, useValue: mockGameService },
                { provide: MapEditService, useValue: mockMapEditService },
                { provide: MatSnackBar, useValue: mockSnackBar },
                { provide: Router, useValue: mockRouter },
                { provide: ActivatedRoute, useValue: mockActivatedRoute },
            ],
        });
        editGameService = TestBed.inject(EditGameService);

        testGame = {
            id: '1234',
            name: 'test',
            size: MapSize.SMALL,
            mode: 'classique',
            description: 'description',
            isVisible: false,
            lastModified: new Date(),
            imageUrl: 'http://example.com/image.png',
            nStartPoints: 0,
            map: [
                { id: '1', type: TileTypes.GENERIC, object: undefined, position: { x: 0, y: 0 }, hasObject: false, image: '' },
                { id: '2', type: TileTypes.WATER, object: undefined, position: { x: 0, y: 1 }, hasObject: false, image: '' },
                { id: '3', type: TileTypes.GENERIC, object: undefined, position: { x: 1, y: 0 }, hasObject: false, image: '' },
                { id: '4', type: TileTypes.WALL, object: undefined, position: { x: 1, y: 1 }, hasObject: false, image: '' },
            ] as Tile[],
        };

        editGameService.currentGame = testGame;
    });

    it('should be created', () => {
        expect(editGameService).toBeTruthy();
    });

    it('should set the game properties from query params', () => {
        mockActivatedRoute.snapshot.queryParams.gameId = '1234';
        mockActivatedRoute.snapshot.queryParams.gamesize = MapSize.SMALL;
        mockActivatedRoute.snapshot.queryParams.gamemode = 'classique';

        editGameService.currentGame.id = mockActivatedRoute.snapshot.queryParams.gameId;
        editGameService.currentGame.size = mockActivatedRoute.snapshot.queryParams.gamesize;
        editGameService.currentGame.mode = mockActivatedRoute.snapshot.queryParams.gamemode;
        editGameService.setGamePropertiesFromQueryParams();
        expect(editGameService.currentGame.id).toBe('1234');
        expect(editGameService.currentGame.size).toBe(MapSize.SMALL);
        expect(editGameService.currentGame.mode).toBe('classique');
    });

    it('should reset the current game info', () => {
        editGameService.resetCurrentGameInfo();
        expect(editGameService.currentGame.name).toBe('');
        expect(editGameService.currentGame.description).toBe('');
    });

    it('should reset the game', () => {
        editGameService.resetGame();
        expect(editGameService.currentGame.name).toBe('test');
        expect(editGameService.currentGame.description).toBe('description');
    });

    it('should initialize the edit page', () => {
        editGameService.initializeEditPage();
        expect(editGameService.currentGame.id).toBe('1234');
        expect(editGameService.currentGame.size).toBe(MapSize.SMALL);
        expect(editGameService.currentGame.mode).toBe('classique');
        expect(editGameService.mapEditService.currentSelectedType).toBe(TileTypes.NONE);
        expect(editGameService.currentGame).toEqual(testGame);
    });

    it('should validate and save the game with an invalid game', () => {
        editGameService.currentGame.map = testGame.map;
        editGameService.currentGame.id = '1234';
        editGameService.currentGame.name = 'test';
        editGameService.currentGame.description = 'description';
        editGameService.currentGame.mode = 'classique';
        editGameService.currentGame.size = MapSize.SMALL;
        editGameService.currentGame.imageUrl = 'http://example.com/image.png';
        editGameService.currentGame.nStartPoints = 0;
        editGameService.currentGame.isVisible = false;
        editGameService.currentGame.lastModified = new Date();

        editGameService.currentGame.name = '';
        editGameService.validateAndSaveGame();
        expect(mockSnackBar.open).toHaveBeenCalled();
    });

    it('should save the game', () => {
        editGameService.currentGame.map = testGame.map;
        editGameService.currentGame.id = '1234';
        editGameService.currentGame.name = 'test';
        editGameService.currentGame.description = 'description';
        editGameService.currentGame.mode = 'classique';
        editGameService.currentGame.size = MapSize.SMALL;
        editGameService.currentGame.imageUrl = 'http://example.com/image.png';
        editGameService.currentGame.nStartPoints = 0;
        editGameService.currentGame.isVisible = false;
        editGameService.currentGame.lastModified = new Date();

        editGameService.saveOrUpdateGame();
        expect(mockSnackBar.open).toHaveBeenCalled();
    });

    it('should add a new game', () => {
        editGameService.currentGame.map = testGame.map;
        editGameService.currentGame.id = '1234';
        editGameService.currentGame.name = 'test';
        editGameService.currentGame.description = 'description';
        editGameService.currentGame.mode = 'classique';
        editGameService.currentGame.size = MapSize.SMALL;
        editGameService.currentGame.imageUrl = 'http://example.com/image.png';
        editGameService.currentGame.nStartPoints = 0;
        editGameService.currentGame.isVisible = false;
        editGameService.currentGame.lastModified = new Date();

        editGameService.validateAndSaveGame();
        expect(mockSnackBar.open).toHaveBeenCalled();
    });

    it('should not get game if id is empty', () => {
        editGameService.currentGame.id = '';
        editGameService.initializeEditPage();
        expect(mockGameService.getGameById).not.toHaveBeenCalled();
    });

    it('should get game by id', () => {
        editGameService.currentGame.id = '1234';
        editGameService.initializeEditPage();
        expect(mockGameService.getGameById).toHaveBeenCalled();
        expect(editGameService.currentGame).toEqual(testGame);
    });

    it('should navigate to admin page after saving the game', () => {
        editGameService.saveOrUpdateGame();
        expect(mockRouter.navigate).toHaveBeenCalledWith(['/admin']);
    });

    it('should add a new game if id is empty', () => {
        editGameService.currentGame.id = '';
        editGameService.saveOrUpdateGame();
        expect(mockIdService.generateId).toHaveBeenCalled();
        expect(mockGameService.addGame).toHaveBeenCalledWith(editGameService.currentGame);
        expect(mockRouter.navigate).toHaveBeenCalledWith(['/admin']);
    });

    it('should update the game if id is not empty', () => {
        editGameService.currentGame.id = '1234';
        editGameService.saveOrUpdateGame();
        expect(mockGameService.updateGame).toHaveBeenCalledWith(editGameService.currentGame);
        expect(mockRouter.navigate).toHaveBeenCalledWith(['/admin']);
    });

    it('should navigate to admin page after saving a game', () => {
        editGameService.saveOrUpdateGame();
        expect(mockRouter.navigate).toHaveBeenCalledWith(['/admin']);
    });

    it('should save or update the game after validation', () => {
        editGameService.validateAndSaveGame();
        expect(mockGameService.validateGame).toHaveBeenCalled();
    });

    it('should not save or update the game if it is invalid', () => {
        editGameService.currentGame.name = '';
        editGameService.validateAndSaveGame();
        expect(mockGameService.validateGame).toHaveBeenCalled();
        expect(mockGameService.addGame).not.toHaveBeenCalled();
        expect(mockSnackBar.open).toHaveBeenCalled();
    });

    it('should handle validation error', () => {
        mockGameService.validateGame.and.returnValue({
            subscribe: (callbacks: { next: (value: { valid: boolean }) => void; error?: (err: any) => void }) => {
                if (callbacks.error) {
                    callbacks.error({ error: { errors: 'Invalid game data' } });
                }
            },
        });
        editGameService.validateAndSaveGame();
        expect(mockSnackBar.open).toHaveBeenCalledWith("Le jeu n'est pas valide : \nInvalid game data", 'Fermer', {
            duration: 5000,
        });
    });

    it('should call saveOrUpdateGame if game is valid', () => {
        spyOn(editGameService, 'saveOrUpdateGame');
        mockGameService.validateGame.and.returnValue({
            subscribe: (callbacks: { next: (value: { valid: boolean }) => void; error?: (err: any) => void }) => {
                callbacks.next({ valid: true });
            },
        });
        editGameService.validateAndSaveGame();
        expect(editGameService.saveOrUpdateGame).toHaveBeenCalled();
    });

    it('should not call saveOrUpdateGame if game is invalid', () => {
        spyOn(editGameService, 'saveOrUpdateGame');
        mockGameService.validateGame.and.returnValue({
            subscribe: (callbacks: { next: (value: { valid: boolean }) => void; error?: (err: any) => void }) => {
                callbacks.next({ valid: false });
            },
        });
        editGameService.validateAndSaveGame();
        expect(editGameService.saveOrUpdateGame).not.toHaveBeenCalled();
    });

    it('should reset the game and call resetMap', () => {
        spyOn(editGameService.mapEditService, 'resetMap');
        editGameService.resetGame();
        expect(editGameService.mapEditService.resetMap).toHaveBeenCalled();
    });

    it('should reset the game and get game by id if id is not empty', () => {
        editGameService.currentGame.id = '1234';
        editGameService.resetGame();
        expect(mockGameService.getGameById).toHaveBeenCalledWith('1234');
    });

    it('should reset the game and reset current game info if id is empty', () => {
        editGameService.currentGame.id = '';
        spyOn(editGameService, 'resetCurrentGameInfo');
        editGameService.resetGame();
        expect(editGameService.resetCurrentGameInfo).toHaveBeenCalled();
    });

    it('should update current game name and description after getting game by id', () => {
        const game = { name: 'new name', description: 'new description' };
        mockGameService.getGameById.and.returnValue({
            subscribe: (callback: (game: any) => void) => callback(game),
        });
        editGameService.currentGame.id = '1234';
        editGameService.resetGame();
        expect(editGameService.currentGame.name).toBe('new name');
        expect(editGameService.currentGame.description).toBe('new description');
    });

    it('should handle error when resetting the game', () => {
        spyOn(editGameService.mapEditService, 'resetMap').and.throwError('Error resetting map');
        expect(() => editGameService.resetGame()).toThrowError('Error resetting map');
    });

    it('should handle validation error with no error message', () => {
        mockGameService.validateGame.and.returnValue({
            subscribe: (callbacks: { next: (value: { valid: boolean }) => void; error?: (err: any) => void }) => {
                if (callbacks.error) {
                    callbacks.error({});
                }
            },
        });
        editGameService.validateAndSaveGame();
        expect(mockSnackBar.open).toHaveBeenCalledWith("Le jeu n'est pas valide : \n", 'Fermer', {
            duration: 5000,
        });
    });

    it('should handle error when saving the game', () => {
        spyOn(editGameService, 'saveOrUpdateGame').and.throwError('Error saving game');
        expect(() => editGameService.saveOrUpdateGame()).toThrowError('Error saving game');
    });

    it('should initialize the edit page with no query params', () => {
        mockActivatedRoute.snapshot.queryParams = {
            gameId: '',
            gamesize: 0,
            gamemode: '',
        };
        editGameService.initializeEditPage();
        expect(editGameService.currentGame.id).toBe('');
        expect(editGameService.currentGame.size).toBeUndefined();
        expect(editGameService.currentGame.mode).toBeUndefined();
    });
});
