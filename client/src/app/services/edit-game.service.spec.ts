/* eslint-disable @typescript-eslint/no-explicit-any */
import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router } from '@angular/router';
import { Game, MapSize } from '@app/interfaces/game';
import { Tile, TileTypes } from '@app/interfaces/tile';
import { of } from 'rxjs';
import { EditGameService } from './edit-game.service';
import { GameService } from './game-services/game.service';
import { IdService } from './id.service';
import { MapEditService } from './map-edit.service';

describe('EditGameService', () => {
    let editGameService: EditGameService;
    // let testGame: Game;
    const testGame: Game = {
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

    const mockIdService = {
        generateId: jasmine.createSpy('generateId').and.returnValue('1234'),
    };
    const mockGameService = {
        getGameById: jasmine.createSpy('getGameById'),
        addGame: jasmine.createSpy('addGame'),
        updateGame: jasmine.createSpy('updateGame'),
        validateGame: jasmine.createSpy('validateGame'),
    };
    const mockMapEditService = {
        resetMap: jasmine.createSpy('resetMap'),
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
                gamesize: MapSize.SMALL,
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

    it('should not validate and save the game if it is invalid', () => {
        editGameService.currentGame.name = '';
        mockGameService.validateGame.and.returnValue({
            subscribe: (callbacks: { next: (value: { valid: boolean }) => void; error?: (err: any) => void }) => {
                callbacks.next({ valid: false });
            },
        });
        editGameService.validateAndSaveGame();

        expect(mockGameService.validateGame).toHaveBeenCalled();
        expect(mockGameService.addGame).not.toHaveBeenCalled();
    });

    it('should initialize the edit page if id is valid', () => {
        mockGameService.getGameById.and.returnValue(of(testGame));
        editGameService.initializeEditPage();

        expect(editGameService.currentGame.id).toBe('1234');
        expect(editGameService.currentGame.size).toBe(MapSize.SMALL);
        expect(editGameService.currentGame.mode).toBe('classique');
    });

    it('should reset the game if the id is valid', () => {
        editGameService.currentGame.id = '1234';
        mockGameService.getGameById.and.returnValue(of(testGame));
        editGameService.resetGame();

        expect(mockMapEditService.resetMap).toHaveBeenCalled();
        expect(editGameService.currentGame.name).toBe('');
        expect(editGameService.currentGame.description).toBe('');
    });

    it('should reset the game if the id is not valid', () => {
        editGameService.currentGame.id = '';
        editGameService.resetGame();

        expect(mockMapEditService.resetMap).toHaveBeenCalled();
        expect(editGameService.currentGame.name).toBe('');
        expect(editGameService.currentGame.description).toBe('');
    });

    it('should add a new game if id is empty', () => {
        editGameService.currentGame.id = '';
        editGameService.saveOrUpdateGame();

        expect(mockIdService.generateId).toHaveBeenCalled();
        expect(mockGameService.addGame).toHaveBeenCalledWith(editGameService.currentGame);
    });

    it('should update the game if id is not empty', () => {
        editGameService.currentGame.id = '1234';
        editGameService.saveOrUpdateGame();

        expect(mockIdService.generateId).not.toHaveBeenCalled();
        expect(mockGameService.updateGame).toHaveBeenCalledWith(editGameService.currentGame);
    });

    it('should save the game if it is valid', () => {
        editGameService.currentGame.map = mockMapEditService.map;
        mockGameService.validateGame.and.returnValue({
            subscribe: (callbacks: { next: (value: { valid: boolean }) => void; error?: (err: any) => void }) => {
                callbacks.next({ valid: true });
            },
        });
        editGameService.saveOrUpdateGame = jasmine.createSpy('saveOrUpdateGame');
        editGameService.validateAndSaveGame();

        expect(mockGameService.validateGame).toHaveBeenCalledWith(editGameService.currentGame);
        expect(editGameService.saveOrUpdateGame).toHaveBeenCalled();
        expect(mockRouter.navigate).toHaveBeenCalledWith(['/admin']);
    });

    it('should not save the game if it is invalid', () => {
        editGameService.currentGame.map = mockMapEditService.map;
        mockGameService.validateGame.and.returnValue({
            subscribe: (callbacks: { next: (value: { valid: boolean }) => void; error?: (err: any) => void }) => {
                callbacks.next({ valid: false });
            },
        });
        editGameService.saveOrUpdateGame = jasmine.createSpy('saveOrUpdateGame');
        editGameService.validateAndSaveGame();

        expect(mockGameService.validateGame).toHaveBeenCalledWith(editGameService.currentGame);
        expect(editGameService.saveOrUpdateGame).not.toHaveBeenCalled();
        expect(mockRouter.navigate).not.toHaveBeenCalled();
    });

    it('should show an error message if validation fails', () => {
        editGameService.currentGame.map = mockMapEditService.map;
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

    it('should set game properties from query params correctly', () => {
        mockActivatedRoute.snapshot.queryParams = {
            gameId: '5678',
            gamesize: MapSize.LARGE,
            gamemode: 'adventure',
        };

        editGameService.setGamePropertiesFromQueryParams();

        expect(editGameService.currentGame.id).toBe('5678');
        expect(editGameService.currentGame.size).toBe(MapSize.LARGE);
        expect(editGameService.currentGame.mode).toBe('adventure');
    });

    it('should set default values if query params are missing', () => {
        mockActivatedRoute.snapshot.queryParams = {
            gameId: '',
            gamesize: MapSize.SMALL,
            gamemode: '',
        };

        editGameService.setGamePropertiesFromQueryParams();

        expect(editGameService.currentGame.id).toBe('');
        expect(editGameService.currentGame.size).toBe(MapSize.SMALL);
        expect(editGameService.currentGame.mode).toBe('');
    });
    it('should fetch game by id if id is not empty', () => {
        spyOn(editGameService, 'resetCurrentGameInfo').and.callThrough();
        spyOn(editGameService, 'setGamePropertiesFromQueryParams').and.callThrough();
        spyOn(editGameService.mapEditService, 'resetMap').and.callThrough();
        mockGameService.getGameById.and.returnValue(of(testGame));

        editGameService.currentGame.id = '1234';
        editGameService.initializeEditPage();

        expect(editGameService.resetCurrentGameInfo).toHaveBeenCalled();
        expect(editGameService.setGamePropertiesFromQueryParams).toHaveBeenCalled();
        expect(editGameService.mapEditService.currentSelectedType).toBe(TileTypes.NONE);
        expect(mockGameService.getGameById).toHaveBeenCalledWith('1234');
        expect(editGameService.currentGame).toEqual(testGame);
    });
    it('should not fetch game by id if id is empty', () => {
        spyOn(editGameService, 'resetCurrentGameInfo').and.callThrough();
        spyOn(editGameService, 'setGamePropertiesFromQueryParams').and.callThrough();
        spyOn(editGameService.mapEditService, 'resetMap').and.callThrough();

        editGameService.currentGame.id = '';
        editGameService.initializeEditPage();

        expect(editGameService.resetCurrentGameInfo).toHaveBeenCalled();
        expect(editGameService.setGamePropertiesFromQueryParams).toHaveBeenCalled();
        expect(editGameService.mapEditService.currentSelectedType).toBe(TileTypes.NONE);
        expect(mockGameService.getGameById).not.toHaveBeenCalled();
    });
});
