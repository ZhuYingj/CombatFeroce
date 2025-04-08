import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GameItem } from '@common/interfaces/game-item';
import { DragDropService } from '@app/services/drag-drop-services/drag-drop.service';
import { EditGameService } from '@app/services/edit-game-services/edit-game.service';
import { GameService } from '@app/services/game-services/game.service';
import { MapEditService } from '@app/services/map-edit-services/map-edit.service';
import { GameItemTypes } from '@common/enums/game-item-types';
import { GameMode } from '@common/enums/game-mode';
import { MapSize } from '@common/enums/map-size';
import { TileTypes } from '@common/enums/tile-type';
import { Game } from '@common/interfaces/game';
import { of } from 'rxjs';
import { MapComponent } from './map.component';
import SpyObj = jasmine.SpyObj;

const DEFAULT_MAP_SIZE = 10;

describe('MapComponent', () => {
    let component: MapComponent;
    let fixture: ComponentFixture<MapComponent>;
    const mockMap = [
        { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
        { type: TileTypes.Generic, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
        { type: TileTypes.Generic, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
        {
            type: TileTypes.Generic,
            position: { x: 1, y: 1 },
            hasObject: true,
            object: {
                type: GameItemTypes.StartPoint,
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
        id: 'a',
        name: 'aaa',
        size: MapSize.Small,
        mode: GameMode.Classic,
        description: 'aaa',
        imageUrl: 'ddd',
        lastModified: new Date(),
        isVisible: true,
        nStartPoints: 2,
        map: mockMap,
    };
    let mapEditServiceSpy: SpyObj<MapEditService>;
    let editGameServiceSpy: SpyObj<EditGameService>;
    let dragDropServiceSpy: SpyObj<DragDropService>;
    let gameServiceSpy: SpyObj<GameService>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [MapComponent],
        }).compileComponents();
    });

    beforeEach(() => {
        mapEditServiceSpy = jasmine.createSpyObj('MapEditService', ['generateDefaultMap', 'loadMap', 'unMarkAsPlaced']);
        editGameServiceSpy = jasmine.createSpyObj('EditGameService', ['']);
        dragDropServiceSpy = jasmine.createSpyObj('DragDropService', ['']);
        gameServiceSpy = jasmine.createSpyObj('GameService', ['getGameById']);
        gameServiceSpy.getGameById.and.returnValue(of(mockGame));

        TestBed.overrideProvider(EditGameService, { useValue: editGameServiceSpy });
        TestBed.overrideProvider(MapEditService, { useValue: mapEditServiceSpy });
        TestBed.overrideProvider(DragDropService, { useValue: dragDropServiceSpy });
        TestBed.overrideProvider(GameService, { useValue: gameServiceSpy });

        fixture = TestBed.createComponent(MapComponent);
        component = fixture.debugElement.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should load map if mapId is provided', () => {
        component.mapId = 'aaa';
        component.mapSize = DEFAULT_MAP_SIZE;
        component['loadOrDefaultMap']();
        expect(mapEditServiceSpy.loadMap).toHaveBeenCalledWith(mockGame.map);
    });

    it('should generate default map if no mapId is provided', () => {
        component.mapSize = DEFAULT_MAP_SIZE;
        component['loadOrDefaultMap']();
        expect(mapEditServiceSpy.loadMap).not.toHaveBeenCalled();
        expect(mapEditServiceSpy.generateDefaultMap).toHaveBeenCalledWith(DEFAULT_MAP_SIZE);
    });

    it('should send delete object to mapEditService', () => {
        component.handleTileDelete({} as GameItem);
        expect(mapEditServiceSpy.unMarkAsPlaced).toHaveBeenCalledWith({} as GameItem);
    });
});
