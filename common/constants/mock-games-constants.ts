import { GameMode } from '../enums/game-mode';
import { MapSize } from '../enums/map-size';
import { Game } from '../interfaces/game';
import { Tile } from '../interfaces/tile';
import { MOCK_MAP } from '@common/constants/mock-constants';


export const TEST_GAMES: Game[] = [
    {
        id: '1234',
        name: 'Test Game',
        isVisible: true,
        mode: GameMode.Classic,
        map: [],
        size: MapSize.Small,
        description: 'Test Description',
        imageUrl: 'http://example.com/image.png',
        lastModified: new Date(),
        nStartPoints: 0,
    },
    {
        id: '5678',
        name: 'New Game',
        isVisible: false,
        mode: GameMode.Classic,
        map: [],
        size: MapSize.Small,
        description: 'New Description',
        imageUrl: 'http://example.com/image.png',
        lastModified: new Date(),
        nStartPoints: 0,
    },
];

export const UPDATED_GAME: Game = {
            id: TEST_GAMES[0].id,
            name: 'Updated Game',
            isVisible: true,
            mode: GameMode.Classic,
            map: [] as Tile[],
            size: MapSize.Small,
            description: 'Updated Description',
            imageUrl: 'http://example.com/image.png',
            lastModified: new Date(),
            nStartPoints: 0,
};

export const UPDATED_GAME_2: Game = {
    id: '9999',
    name: 'Updated Game',
    isVisible: true,
    mode: GameMode.Classic,
    map: [] as Tile[],
    size: MapSize.Small,
    description: 'Updated Description',
    imageUrl: 'http://example.com/image.png',
    lastModified: new Date(),
    nStartPoints: 0,
};

export const NEW_GAME: Game = {
    id: '91011',
    name: 'Added Game',
    isVisible: true,
    mode: GameMode.Classic,
    map: [] as Tile[],
    size: MapSize.Small,
    description: 'Added Description',
    imageUrl: 'http://example.com/image.png',
    lastModified: new Date(),
    nStartPoints: 0,
};

export const EXISTING_GAME: Game = {
    id: '1234',
    name: 'Duplicate Game',
    isVisible: true,
    mode: GameMode.Classic,
    map: [],
    size: MapSize.Small,
    description: 'Duplicate Description',
    imageUrl: 'http://example.com/image.png',
    lastModified: new Date(),
    nStartPoints: 0,
};

export const PLAY_GAME_MOCK: Game = {
    id: 'game123',
    name: 'aaa',
    size: MapSize.SMALL,
    mode: GameMode.CLASSIC,
    description: 'aaa',
    imageUrl: 'ddd',
    lastModified: new Date(),
    isVisible: true,
    nStartPoints: 2,
    map: MOCK_MAP,
};