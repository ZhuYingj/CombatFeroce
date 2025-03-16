import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlayMapComponent } from './play-map.component';
import { GameService } from '@app/services/game-services/game.service';
import { MapSize } from '@common/enums/map-size';
import { GameMode } from '@common/enums/game-mode';
import { Game } from '@common/interfaces/game';
import { TileTypes } from '@common/enums/tile-type';
import { GameItemTypes } from '@common/enums/game-item-types';
import { of } from 'rxjs';
import SpyObj = jasmine.SpyObj;

describe('PlayMapComponent', () => {
    let component: PlayMapComponent;
    let fixture: ComponentFixture<PlayMapComponent>;
    let gameServiceSpy: SpyObj<GameService>;
    const mockMap = [
        { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
        { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
        { type: TileTypes.GENERIC, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
        {
            type: TileTypes.GENERIC,
            position: { x: 1, y: 1 },
            hasObject: true,
            object: {
                type: GameItemTypes.STARTPOINT,
                id: 0,
                name: '',
                description: '',
                imagePath: '',
            },
            image: '',
            id: '1;1',
        },
    ];
    const mockGame: Game = {
        id: 'game123',
        name: 'aaa',
        size: MapSize.SMALL,
        mode: GameMode.CLASSIC,
        description: 'aaa',
        imageUrl: 'ddd',
        lastModified: new Date(),
        isVisible: true,
        nStartPoints: 2,
        map: mockMap,
    };
    const mockLobby = {
        code: '123',
        players: [],
        isLocked: false,
        host: 'host',
        game: mockGame,
        minPlayers: 1,
        maxPlayers: 2,
    };

    beforeEach(async () => {
        gameServiceSpy = jasmine.createSpyObj('GameService', ['getGameById', 'updateGameVisibilityById']);
        gameServiceSpy.getGameById.and.returnValue(of(mockGame));
        await TestBed.configureTestingModule({
            imports: [PlayMapComponent],
            providers: [{ provide: GameService, useValue: gameServiceSpy }],
        }).compileComponents();

        fixture = TestBed.createComponent(PlayMapComponent);
        component = fixture.componentInstance;
        component.lobby = mockLobby;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize the map from the game service', () => {
        component.ngOnInit();
        fixture.detectChanges();
        expect(gameServiceSpy.getGameById).toHaveBeenCalledWith('game123');
        expect(component.map).toEqual(mockGame.map);
    });
});
