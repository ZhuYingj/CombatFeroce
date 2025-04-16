import { Tile } from '../interfaces/tile';
import { GameItem } from '../interfaces/game-item';
import { GameItemTypes } from '../enums/game-item-types';
import { TileTypes } from '../enums/tile-type';
import { FLAG, ITEMS } from '../constants/items';
import { FORM_PLAYER_AI_MOCK, FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2, FORM_PLAYER_MOCK_2_2 } from './form-player-constants';


export const MOCK_VALID_MAP_1: Tile[] = [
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
]

export const MOCK_MAP_RANDOM_ITEM: Tile[] = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.Generic, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.Generic, position: { x: 1, y: 0 }, hasObject: true, image: '', id: '1;0', 
        object: {
            type: GameItemTypes.StartPoint,
            id: 0,
            name: '',
            description: '',
            imagePath: '',
        },
    },
    {
        type: TileTypes.Generic,
        position: { x: 1, y: 1 },
        hasObject: true,
        object: {
            type: GameItemTypes.Random,
            id: 0,
            name: '',
            description: '',
            imagePath: '',
        },
        image: '',
        id: '1;1',
    },
]

export const MAP_WITH_ITEMS: Tile[] = [
    {
        type: TileTypes.Generic,
        position: { x: 0, y: 0 },
        hasObject: true,
        object: { type: GameItemTypes.Flag, id: 0, name: '', description: '', imagePath: '' },
        image: '',
        id: '0;0',
    },
    {
        type: TileTypes.Generic,
        position: { x: 0, y: 1 },
        hasObject: true,
        object: { type: GameItemTypes.StartPoint, id: 1, name: '', description: '', imagePath: '' },
        image: '',
        id: '0;1',
    },
    {
        type: TileTypes.Generic,
        position: { x: 1, y: 0 },
        hasObject: true,
        object: { type: GameItemTypes.Random, id: 2, name: '', description: '', imagePath: '' },
        image: '',
        id: '1;0',
    },
    {
        type: TileTypes.Generic,
        position: { x: 1, y: 1 },
        hasObject: true,
        object: { type: GameItemTypes.Random, id: 3, name: '', description: '', imagePath: '' },
        image: '',
        id: '1;1',
    },
];

export const MAP_WITH_FLAGS: Tile[] = [
    {
        type: TileTypes.Generic,
        position: { x: 0, y: 0 },
        hasObject: true,
        object: { type: GameItemTypes.Flag, id: 0, name: '', description: '', imagePath: '' },
        image: '',
        id: '0;0',
    },
    {
        type: TileTypes.Generic,
        position: { x: 0, y: 1 },
        hasObject: false,
        image: '',
        id: '0;1',
    },
    {
        type: TileTypes.Generic,
        position: { x: 1, y: 0 },
        hasObject: false,
        image: '',
        id: '1;0',
    },
    {
        type: TileTypes.Generic,
        position: { x: 1, y: 1 },
        hasObject: false,
        image: '',
        id: '1;1',
    },
];

export const MOCK_VALID_MAP_2: Tile[] = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.Wall, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.Wall, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.Wall, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
];

export const MOCK_VALID_MAP_3: Tile[] = [
    ...MOCK_VALID_MAP_1,
    {
        type: TileTypes.Generic,
        position: { x: 2, y: 0 },
        hasObject: true,
        object: {
            type: GameItemTypes.StartPoint,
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
        type: TileTypes.Generic,
        position: { x: 0, y: 1 },
        hasObject: true,
        object: {
            type: GameItemTypes.StartPoint,
            id: 2,
            name: '',
            description: '',
            imagePath: '',
        },
        image: '',
        id: '0;1',
    },
    {
        type: TileTypes.Generic,
        position: { x: 1, y: 0 },
        hasObject: true,
        object: {
            type: GameItemTypes.StartPoint,
            id: 3,
            name: '',
            description: '',
            imagePath: '',
        },
        image: '',
        id: '1;0',
    },
];

export const MOCK_VALID_MAP_5: Tile[] = [
    ...MOCK_VALID_MAP_1,
    {
        type: TileTypes.Generic,
        position: { x: 2, y: 0 },
        hasObject: true,
       object: {
            id: 1,
            name: 'Potion de vitesse',
            type: GameItemTypes.Attribute,
            description: 'Une potion permettant de te donner de la vitesse!',
            affectsAttribute: true,
            imagePath: 'assets/items/potion.png',
        },
        image: '',
        id: '2;0',
    },
];

export const TEST_MAP: Tile[] = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.DoorOpen, position: { x: 1, y: 0 }, hasObject: true, image: '', id: '1;0' },
    { type: TileTypes.Generic, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.Generic, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.Generic, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.Generic, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.Generic, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.Generic, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.Generic, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const TEST_MAP_ITEM_AI: Tile[] = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: true, image: '', id: '0;0', object: ITEMS[7], player: FORM_PLAYER_AI_MOCK},
    { type: TileTypes.Generic, position: { x: 1, y: 0 }, hasObject: true, image: '', id: '1;0' },
    { type: TileTypes.Generic, position: { x: 2, y: 0 }, hasObject: true, image: '', id: '2;0', object: ITEMS[1] },
    { type: TileTypes.Wall, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.Ice, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.Wall, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.Generic, position: { x: 0, y: 2 }, hasObject: true, image: '', id: '0;2', object: ITEMS[3]},
    { type: TileTypes.Generic, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.Generic, position: { x: 2, y: 2 }, hasObject: true, image: '', id: '2;2', object: FLAG},
];

export const TEST_MAP_CTF_AI: Tile[] = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: true, image: '', id: '0;0', object: ITEMS[7], player: FORM_PLAYER_AI_MOCK},
    { type: TileTypes.Generic, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.Generic, position: { x: 2, y: 0 }, hasObject: true, image: '', id: '2;0', object: FLAG },
    { type: TileTypes.Wall, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.Ice, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.Wall, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.DoorClosed, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.Generic, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.Generic, position: { x: 2, y: 2 }, hasObject: true, image: '', id: '2;2', object: ITEMS[7], player : FORM_PLAYER_MOCK},
];

export const TEST_MAP_CTF_AI_MOVE: Tile[] = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0', player: FORM_PLAYER_AI_MOCK},
    { type: TileTypes.Generic, position: { x: 1, y: 0 }, hasObject: true, image: '', id: '1;0', object: FLAG},
    { type: TileTypes.Generic, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0'},
];

export const TEST_MAP_CTF_DOORCLOSED_AI: Tile[] = [
    { type: TileTypes.Ice, position: { x: 0, y: 0 }, hasObject: true, image: '', id: '0;0', object: ITEMS[7], player: FORM_PLAYER_AI_MOCK},
    { type: TileTypes.Wall, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.Ice, position: { x: 2, y: 0 }, hasObject: true, image: '', id: '2;0', object: FLAG },
    { type: TileTypes.Ice, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.DoorClosed, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.Ice, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.DoorClosed, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2'},
    { type: TileTypes.Wall, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2', },
    { type: TileTypes.Generic, position: { x: 2, y: 2 }, hasObject: true, image: '', id: '2;2', object: ITEMS[7], player : FORM_PLAYER_MOCK},
];

export const TEST_MAP_CTF_AI_HAS_FLAG: Tile[] = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: true, image: '', id: '0;0' , object: ITEMS[7]},
    { type: TileTypes.Generic, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.Generic, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0', player: FORM_PLAYER_AI_MOCK},
    { type: TileTypes.Wall, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.Ice, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.Wall, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.DoorClosed, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.Generic, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.Generic, position: { x: 2, y: 2 }, hasObject: true, image: '', id: '2;2', object: ITEMS[7], player : FORM_PLAYER_MOCK},
];

export const TEST_MAP_AI_ACTION: Tile[] = [
    { type: TileTypes.DoorClosed, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.Generic, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' , player : FORM_PLAYER_AI_MOCK },
    { type: TileTypes.Generic, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0', player: FORM_PLAYER_MOCK_2_2 },
];

export const TEST_MAP_AI_BLOCKED: Tile[] = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: true, image: '', id: '0;0' , object: ITEMS[7]},
    { type: TileTypes.Generic, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' , player : FORM_PLAYER_MOCK_2_2},
    { type: TileTypes.Generic, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0', player: FORM_PLAYER_AI_MOCK },
];

export const TEST_MAP_CTF_NO_FLAG: Tile[] = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0', player: FORM_PLAYER_AI_MOCK},
    { type: TileTypes.Generic, position: { x: 1, y: 0 }, hasObject: true, image: '', id: '1;0' },
    { type: TileTypes.Generic, position: { x: 2, y: 0 }, hasObject: true, image: '', id: '2;0', object: ITEMS[1]},
    { type: TileTypes.Wall, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.Ice, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.Wall, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.DoorClosed, position: { x: 0, y: 2 }, hasObject: true, image: '', id: '0;2', object: ITEMS[3]},
    { type: TileTypes.Generic, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.Generic, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2', player : FORM_PLAYER_MOCK},
];

export const VALID_HORIZONTAL_DOOR_MAP: Tile[] = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.Generic, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.Generic, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.Wall, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.DoorOpen, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.Wall, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.Generic, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.Generic, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.Generic, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const VALID_VERTICAL_DOOR_MAP: Tile[] = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.Wall, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.Generic, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.Generic, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.DoorOpen, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.Generic, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.Generic, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.Wall, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.Generic, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const INVALID_CASE_1: Tile[] = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.Wall, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.Generic, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.Wall, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.DoorOpen, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.Generic, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.Generic, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.Wall, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.Generic, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const INVALID_CASE_2: Tile[] = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.Wall, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.Generic, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.Wall, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.DoorOpen, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.Wall, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.Generic, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.Generic, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.Generic, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const INVALID_CASE_3: Tile[] = [
    { type: TileTypes.Wall, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.DoorOpen, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.Wall, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.Generic, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.Generic, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.Generic, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.Generic, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.Generic, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.Generic, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const GENERIC_MAP_1: Tile[] = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Generic, position: { x: 0, y: 1 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Generic, position: { x: 0, y: 2 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Generic, position: { x: 1, y: 0 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Generic, position: { x: 1, y: 1 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Generic, position: { x: 1, y: 2 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Generic, position: { x: 2, y: 0 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Generic, position: { x: 2, y: 1 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Generic, position: { x: 2, y: 2 }, id: '', hasObject: false, image: '' },
];

export const GENERIC_MAP_2: Tile[] = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Generic, position: { x: 0, y: 1 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Generic, position: { x: 0, y: 2 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Wall, position: { x: 1, y: 0 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Wall, position: { x: 1, y: 1 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Wall, position: { x: 1, y: 2 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Generic, position: { x: 2, y: 0 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Generic, position: { x: 2, y: 1 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Generic, position: { x: 2, y: 2 }, id: '', hasObject: false, image: '' },
];

export const GENERIC_MAP_3: Tile[] = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Wall, position: { x: 0, y: 1 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Generic, position: { x: 0, y: 2 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Wall, position: { x: 1, y: 0 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Wall, position: { x: 1, y: 1 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Generic, position: { x: 1, y: 2 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Generic, position: { x: 2, y: 0 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Generic, position: { x: 2, y: 1 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Generic, position: { x: 2, y: 2 }, id: '', hasObject: false, image: '' },
];

export const GENERIC_MAP_4: Tile[] = [
    { type: TileTypes.Wall, position: { x: 0, y: 0 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Wall, position: { x: 1, y: 0 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Wall, position: { x: 2, y: 0 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Wall, position: { x: 0, y: 1 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Wall, position: { x: 1, y: 1 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Wall, position: { x: 2, y: 1 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Wall, position: { x: 0, y: 2 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Wall, position: { x: 1, y: 2 }, id: '', hasObject: false, image: '' },
    { type: TileTypes.Wall, position: { x: 2, y: 2 }, id: '', hasObject: false, image: '' },
];

export const GENERIC_MAP_5: Tile[] = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '1' },
    { type: TileTypes.Wall, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '2' },
    { type: TileTypes.Generic, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '3' },
    { type: TileTypes.Generic, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '4' },
    { type: TileTypes.DoorOpen, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '5' },
    { type: TileTypes.Generic, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '6' },
    { type: TileTypes.Generic, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '7' },
    { type: TileTypes.Wall, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '8' },
    { type: TileTypes.Generic, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '9' },
];

export const GENERIC_MAP_6: Tile[] = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.DoorOpen, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.Generic, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.Generic, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.Generic, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.Generic, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.Generic, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.Wall, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.Generic, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const GENERIC_MAP_7: Tile[] = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.Generic, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.Generic, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.Generic, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.DoorOpen, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.Generic, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.Generic, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.Generic, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.Generic, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const GENERIC_MAP_8: Tile[] = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.Wall, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.Generic, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.Generic, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.DoorOpen, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.Generic, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.Generic, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.Wall, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.Generic, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const GENERIC_MAP_9: Tile[] = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.Generic, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.Generic, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.Wall, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.DoorOpen, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.Wall, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.Generic, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.Generic, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.Generic, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const GENERIC_MAP_10: Tile[] = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.Generic, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.Generic, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.Wall, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.DoorOpen, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.Wall, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.Generic, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.Generic, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.Generic, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const GENERIC_MAP_11: Tile[] = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.Generic, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.Generic, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.Generic, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.DoorOpen, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.Generic, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.Generic, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.Generic, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.Generic, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const GENERIC_MAP_12: Tile[] = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.Generic, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.Generic, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.Wall, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.DoorOpen, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' },
    { type: TileTypes.Wall, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.Generic, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.Wall, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.Generic, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const GET_REACHABLE_MAP: Tile[] = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.DoorOpen, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.Ice, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.Wall, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.Generic, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' , player: FORM_PLAYER_MOCK},
    { type: TileTypes.Wall, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.Generic, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.DoorClosed, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.None, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const GET_REACHABLE_RESULT: Tile[] = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.DoorOpen, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.Ice, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.Generic, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1' , player: FORM_PLAYER_MOCK},
];

export const GET_SHORTEST_PATH_MAP: Tile[] = [
    { type: TileTypes.Ice, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.Generic, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1', player: FORM_PLAYER_MOCK },
    { type: TileTypes.Generic, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.Generic, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.DoorClosed, position: { x: 1, y: 1 }, hasObject: false, image: '', id: '1;1'},
    { type: TileTypes.Generic, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.Generic, position: { x: 2, y: 0 }, hasObject: false, image: '', id: '2;0' },
    { type: TileTypes.Generic, position: { x: 2, y: 1 }, hasObject: false, image: '', id: '2;1' },
    { type: TileTypes.Ice, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const GET_SHORTEST_PATH_RESULT: Tile[] = [
    { type: TileTypes.Generic, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.Generic, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.Ice, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const PLAYER_ON_ICE: Tile[] = [
    { type: TileTypes.Ice, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' , player: FORM_PLAYER_MOCK},
    { type: TileTypes.Generic, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' },
    { type: TileTypes.Ice, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const PLAYER_ON_WATER: Tile[] = [
    { type: TileTypes.Water, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' , player: FORM_PLAYER_MOCK},
];

export const PLAYER_NOT_ON_ICE: Tile[] = [
    { type: TileTypes.Ice, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' },
    { type: TileTypes.Generic, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2', player: FORM_PLAYER_MOCK},
    { type: TileTypes.Ice, position: { x: 2, y: 2 }, hasObject: false, image: '', id: '2;2' },
];

export const TWO_PLAYER_MAP: Tile[] = [
    { type: TileTypes.Ice, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' , player: FORM_PLAYER_MOCK },
    { type: TileTypes.Generic, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' , player: FORM_PLAYER_MOCK_2 },
];

const MOCK_STARTPOINT_ITEM: GameItem = {
    id: 2,
    name: 'startPoint',
    type: GameItemTypes.StartPoint,
    description: '',
    imagePath: '',
}

export const MOCK_STARTPOINT_MAP: Tile[] = [
    { type: TileTypes.Ice, position: { x: 0, y: 2 }, hasObject: false, image: '', id: '0;2' , player: FORM_PLAYER_MOCK },
    { type: TileTypes.Generic, position: { x: 1, y: 2 }, hasObject: false, image: '', id: '1;2' , player: FORM_PLAYER_MOCK_2 },
    { type: TileTypes.Ice, position: { x: 2, y: 2 }, hasObject: true, image: '', id: '2;2', object: MOCK_STARTPOINT_ITEM},
];


export const PLAY_GAME_MAP : Tile[] = [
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


