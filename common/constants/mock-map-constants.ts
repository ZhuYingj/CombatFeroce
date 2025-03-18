import { Tile } from '@common/interfaces/tile';
import { GameItemTypes } from '../enums/game-item-types';
import { TileTypes } from '../enums/tile-type';
import { FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2 } from './form-player-constants';
import { GameItem } from '../../client/src/app/interfaces/game-item';


export const MOCK_VALID_MAP_1: Tile[] = [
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
    ]

export const Map_WITH_ITEMS: Tile[] = [
    {
        type: TileTypes.GENERIC,
        position: { x: 0, y: 0 },
        hasObject: true,
        object: { type: GameItemTypes.FLAG, id: 0, name: '', description: '', imagePath: '' },
        image: '',
        id: '0;0',
    },
    {
        type: TileTypes.GENERIC,
        position: { x: 0, y: 1 },
        hasObject: true,
        object: { type: GameItemTypes.STARTPOINT, id: 1, name: '', description: '', imagePath: '' },
        image: '',
        id: '0;1',
    },
    {
        type: TileTypes.GENERIC,
        position: { x: 1, y: 0 },
        hasObject: true,
        object: { type: GameItemTypes.RANDOM, id: 2, name: '', description: '', imagePath: '' },
        image: '',
        id: '1;0',
    },
    {
        type: TileTypes.GENERIC,
        position: { x: 1, y: 1 },
        hasObject: true,
        object: { type: GameItemTypes.RANDOM, id: 3, name: '', description: '', imagePath: '' },
        image: '',
        id: '1;1',
    },
];

export const Map_WITH_FLAGS: Tile[] = [
    {
        type: TileTypes.GENERIC,
        position: { x: 0, y: 0 },
        hasObject: true,
        object: { type: GameItemTypes.FLAG, id: 0, name: '', description: '', imagePath: '' },
        image: '',
        id: '0;0',
    },
    {
        type: TileTypes.GENERIC,
        position: { x: 0, y: 1 },
        hasObject: false,
        image: '',
        id: '0;1',
    },
    {
        type: TileTypes.GENERIC,
        position: { x: 1, y: 0 },
        hasObject: false,
        image: '',
        id: '1;0',
    },
    {
        type: TileTypes.GENERIC,
        position: { x: 1, y: 1 },
        hasObject: false,
        image: '',
        id: '1;1',
    },
];

export const MOCK_VALID_MAP_2: Tile[] = [
    { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.WALL, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.WALL, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.WALL, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
];

export const MOCK_VALID_MAP_3: Tile[] = [
    ...MOCK_VALID_MAP_1,
    {
        type: TileTypes.GENERIC,
        position: { x: 2, y: 0 },
        hasObject: true,
        object: {
            type: GameItemTypes.STARTPOINT,
            id: 1,
            name: '',
            description: '',
            imagePath: '',
        },
        image: '',
        id: '2;0',
    },
]

export const MOCK_VALID_MAP_4: Tile[] = [
    ...MOCK_VALID_MAP_3,
    {
        type: TileTypes.GENERIC,
        position: { x: 0, y: 1 },
        hasObject: true,
        object: {
            type: GameItemTypes.STARTPOINT,
            id: 2,
            name: '',
            description: '',
            imagePath: '',
        },
        image: '',
        id: '0;1',
    },
    {
        type: TileTypes.GENERIC,
        position: { x: 1, y: 0 },
        hasObject: true,
        object: {
            type: GameItemTypes.STARTPOINT,
            id: 3,
            name: '',
            description: '',
            imagePath: '',
        },
        image: '',
        id: '1;0',
    },
]

export const TEST_MAP: Tile[] = [
    { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.DOOR_OPEN, position: { x: 1, y: 0 }, hasObject: true, image: '', id: '1;0' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.GENERIC, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.GENERIC, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const VALID_HORIZONTAL_DOOR_MAP: Tile[] = [
    { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.WALL, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.DOOR_OPEN, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.WALL, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const VALID_VERTICAL_DOOR_MAP: Tile[] = [
    { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.WALL, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.GENERIC, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.DOOR_OPEN, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.GENERIC, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.WALL, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const INVALID_CASE_1: Tile[] = [
    { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.WALL, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.WALL, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.DOOR_OPEN, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.GENERIC, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.WALL, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const INVALID_CASE_2: Tile[] = [
    { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.WALL, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.WALL, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.DOOR_OPEN, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.WALL, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const INVALID_CASE_3: Tile[] = [
    { type: TileTypes.WALL, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.DOOR_OPEN, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.WALL, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.GENERIC, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.GENERIC, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.GENERIC, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const GENERIC_MAP_1: Tile[] = [
    { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.GENERIC, position: { x: 1, y: 0 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.GENERIC, position: { x: 1, y: 1 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.GENERIC, position: { x: 1, y: 2 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 1 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, id: '', hasObject: false, image: '' },
];

export const GENERIC_MAP_2: Tile[] = [
    { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.WALL, position: { x: 1, y: 0 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.WALL, position: { x: 1, y: 1 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.WALL, position: { x: 1, y: 2 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 1 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, id: '', hasObject: false, image: '' },
];

export const GENERIC_MAP_3: Tile[] = [
    { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.WALL, position: { x: 0, y: 1 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.WALL, position: { x: 1, y: 0 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.WALL, position: { x: 1, y: 1 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.GENERIC, position: { x: 1, y: 2 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 1 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, id: '', hasObject: false, image: '' },
];

export const GENERIC_MAP_4: Tile[] = [
    { type: TileTypes.WALL, position: { x: 0, y: 0 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.WALL, position: { x: 1, y: 0 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.WALL, position: { x: 2, y: 0 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.WALL, position: { x: 0, y: 1 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.WALL, position: { x: 1, y: 1 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.WALL, position: { x: 2, y: 1 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.WALL, position: { x: 0, y: 2 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.WALL, position: { x: 1, y: 2 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.WALL, position: { x: 2, y: 2 }, id: '', hasObject: false, image: '' },
];

export const GENERIC_MAP_5: Tile[] = [
    { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '1' },
    { type: TileTypes.WALL, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '2' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '3' },
    { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '4' },
    { type: TileTypes.DOOR_OPEN, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '5' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '6' },
    { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '7' },
    { type: TileTypes.WALL, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '8' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '9' },
];

export const GENERIC_MAP_6: Tile[] = [
    { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.DOOR_OPEN, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.GENERIC, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.WALL, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const GENERIC_MAP_7: Tile[] = [
    { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.GENERIC, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.DOOR_OPEN, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.GENERIC, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const GENERIC_MAP_8: Tile[] = [
    { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.WALL, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.DOOR_OPEN, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.WALL, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const GENERIC_MAP_9: Tile[] = [
    { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.GENERIC, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.WALL, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.DOOR_OPEN, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.WALL, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.GENERIC, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const GENERIC_MAP_10: Tile[] = [
    { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.GENERIC, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.WALL, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.DOOR_OPEN, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.WALL, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.GENERIC, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const GENERIC_MAP_11: Tile[] = [
    { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.GENERIC, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.DOOR_OPEN, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.GENERIC, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const GENERIC_MAP_12: Tile[] = [
    { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.GENERIC, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.WALL, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.DOOR_OPEN, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.WALL, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.WALL, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const GET_REACHABLE_MAP: Tile[] = [
    { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.DOOR_OPEN, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.ICE, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.WALL, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.GENERIC, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' , player: FORM_PLAYER_MOCK},
    { type: TileTypes.WALL, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.DOOR_CLOSED, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.NONE, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const GET_REACHABLE_RESULT: Tile[] = [
    { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.DOOR_OPEN, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.ICE, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.GENERIC, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' , player: FORM_PLAYER_MOCK},
];

export const GET_SHORTEST_PATH_MAP: Tile[] = [
    { type: TileTypes.ICE, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1', player: FORM_PLAYER_MOCK },
    { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.GENERIC, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.DOOR_CLOSED, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1'},
    { type: TileTypes.GENERIC, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.GENERIC, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.ICE, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const GET_SHORTEST_PATH_RESULT: Tile[] = [
    { type: TileTypes.GENERIC, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.GENERIC, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.ICE, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const PLAYER_ON_ICE: Tile[] = [
    { type: TileTypes.ICE, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' , player: FORM_PLAYER_MOCK},
    { type: TileTypes.GENERIC, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.ICE, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const PLAYER_NOT_ON_ICE: Tile[] = [
    { type: TileTypes.ICE, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.GENERIC, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2', player: FORM_PLAYER_MOCK},
    { type: TileTypes.ICE, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const TWO_PLAYER_MAP: Tile[] = [
    { type: TileTypes.ICE, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' , player: FORM_PLAYER_MOCK },
    { type: TileTypes.GENERIC, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' , player: FORM_PLAYER_MOCK_2 },
];

const MOCK_STARTPOINT_ITEM: GameItem = {
    id: 2,
    name: 'startPoint',
    type: GameItemTypes.STARTPOINT,
    description: '',
    imagePath: '',
}

export const MOCK_STARTPOINT_MAP: Tile[] = [
    { type: TileTypes.ICE, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' , player: FORM_PLAYER_MOCK },
    { type: TileTypes.GENERIC, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' , player: FORM_PLAYER_MOCK_2 },
    { type: TileTypes.ICE, position: { x: 2, y: 2 }, hasObject: true, image: '', id: '2;2', object: MOCK_STARTPOINT_ITEM},
];