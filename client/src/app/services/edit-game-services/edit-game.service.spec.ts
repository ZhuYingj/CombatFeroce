/* eslint-disable @typescript-eslint/no-explicit-any */ // Pour les methodes privées
import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router } from '@angular/router';
import { Game } from '@common/game';
import { Tile } from '@common/tile';
import { of, throwError } from 'rxjs';
import { EditGameService } from './edit-game.service';
import { GameService } from '@app/services/game-services/game.service';
import { IdService } from '@app/services/id-services/id.service';
import { MapEditService } from '@app/services/map-edit-services/map-edit.service';
import { MapSize } from '@common/map-size';
import { TileTypes } from '@common/tile-type';
import { GameMode } from '@common/game-mode';

describe('EditGameService', () => {
    let editGameService: EditGameService;
    let mockGameService: jasmine.SpyObj<GameService>;
    let mockIdService: jasmine.SpyObj<IdService>;
    let mockMapEditService: jasmine.SpyObj<MapEditService>;
    let mockSnackBar: jasmine.SpyObj<MatSnackBar>;
    let mockRouter: jasmine.SpyObj<Router>;
    let mockActivatedRoute: jasmine.SpyObj<ActivatedRoute>;
    let testGame: Game;

    beforeEach(() => {
        testGame = {
            id: '1234',
            name: 'test',
            size: MapSize.SMALL,
            mode: GameMode.CLASSIC,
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

        mockIdService = jasmine.createSpyObj('IdService', ['generateId']);
        mockIdService.generateId.and.returnValue('1234');
        mockGameService = jasmine.createSpyObj('GameService', ['getGameById', 'addGame', 'updateGame', 'validateGame']);
        mockGameService.validateGame.and.returnValue(of({ valid: true }));
        mockGameService.getGameById.and.returnValue(of(testGame));
        mockGameService.addGame.and.returnValue(of(testGame));
        mockGameService.updateGame.and.returnValue(of(testGame));
        mockMapEditService = jasmine.createSpyObj('MapEditService', ['resetMap', 'map', 'currentSelectedType']);
        mockSnackBar = jasmine.createSpyObj('MatSnackBar', ['open']);
        mockRouter = jasmine.createSpyObj('Router', ['navigate']);
        mockActivatedRoute = {
            snapshot: {
                queryParams: {
                    gameId: '1234',
                    gamesize: MapSize.SMALL,
                    gamemode: 'classique',
                },
            },
        } as any;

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

    it('should initialize the edit page if id is valid', () => {
        editGameService.initializeEditPage();

        expect(editGameService.currentGame.id).toBe('1234');
        expect(editGameService.currentGame.size).toBe(MapSize.SMALL);
        expect(editGameService.currentGame.mode).toBe('classique');
    });

    it('should reset the game if the id is valid', () => {
        editGameService.currentGame.id = '1234';
        editGameService.resetGame();

        expect(mockMapEditService.resetMap).toHaveBeenCalled();
        expect(editGameService.currentGame.name).toBe('test');
        expect(editGameService.currentGame.description).toBe('description');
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

    it('should update the game if id exist', () => {
        editGameService.currentGame.id = '1234';
        editGameService.saveOrUpdateGame();

        expect(mockGameService.updateGame).toHaveBeenCalledWith(editGameService.currentGame);
    });

    it('should validate and save the game if game is valid', () => {
        mockGameService.validateGame.and.returnValue(of({ valid: true }));

        editGameService.validateAndSaveGame();
        expect(mockGameService.validateGame).toHaveBeenCalledWith(editGameService.currentGame);
    });

    it('should show an error message if the game is not valid', () => {
        const errorResponse = { error: { errors: 'Invalid game data' } };
        mockGameService.validateGame.and.returnValue(of({ valid: false, errors: errorResponse }));

        editGameService.validateAndSaveGame();

        expect(mockGameService.validateGame).toHaveBeenCalledWith(editGameService.currentGame);
    });

    it('should handle validation error response', () => {
        const errorResponse = { error: { errors: 'Validation error' } };
        mockGameService.validateGame.and.returnValue(of({ valid: false, errors: errorResponse }));

        editGameService.validateAndSaveGame();

        expect(mockGameService.validateGame).toHaveBeenCalledWith(editGameService.currentGame);
    });

    it('should validate and save the game if game is valid', () => {
        mockGameService.validateGame.and.returnValue(of({ valid: true }));

        editGameService.validateAndSaveGame();

        expect(mockGameService.validateGame).toHaveBeenCalledWith(editGameService.currentGame);
        expect(mockRouter.navigate).toHaveBeenCalledWith(['/admin']);
    });

    it('should display an error message if game validation fails', () => {
        const errorResponse = { error: { errors: 'Test error message' } };
        mockGameService.validateGame.and.returnValue(throwError(() => errorResponse));

        editGameService.validateAndSaveGame();

        expect(mockSnackBar.open).toHaveBeenCalledWith("Le jeu n'est pas valide : \nTest error message", 'Fermer', { duration: 5000 });
    });

    it('should set game size to SMALL if gamesize query param is SMALL', () => {
        mockActivatedRoute.snapshot.queryParams.gamesize = MapSize.SMALL;
        editGameService.setGamePropertiesFromQueryParams();
        expect(editGameService.currentGame.size).toBe(MapSize.SMALL);
    });

    it('should set game size to MEDIUM if gamesize query param is MEDIUM', () => {
        mockActivatedRoute.snapshot.queryParams.gamesize = MapSize.MEDIUM;
        editGameService.setGamePropertiesFromQueryParams();
        expect(editGameService.currentGame.size).toBe(MapSize.MEDIUM);
    });

    it('should set game size to LARGE if gamesize query param is LARGE', () => {
        mockActivatedRoute.snapshot.queryParams.gamesize = MapSize.LARGE;
        editGameService.setGamePropertiesFromQueryParams();
        expect(editGameService.currentGame.size).toBe(MapSize.LARGE);
    });

    it('should set game size to SMALL if gamesize query param is invalid', () => {
        mockActivatedRoute.snapshot.queryParams.gamesize = 'invalid';
        editGameService.setGamePropertiesFromQueryParams();
        expect(editGameService.currentGame.size).toBe(MapSize.SMALL);
    });
});
