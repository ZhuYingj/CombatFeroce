import { AiType, DiceValue } from '../enums/form-player-enum';
import { FormPlayer } from '../interfaces/form-player';

export const DEFAULT_VALUE = 4;
export const ADDED_STAT_VALUE = 2;
export const NB_AVATAR = 12;

export const AVATARS = [
    'assets/avatar-images/avatar1/static.png',
    'assets/avatar-images/avatar2/static.png',
    'assets/avatar-images/avatar3/static.png',
    'assets/avatar-images/avatar4/static.png',
    'assets/avatar-images/avatar5/static.png',
    'assets/avatar-images/avatar6/static.png',
    'assets/avatar-images/avatar7/static.png',
    'assets/avatar-images/avatar8/static.png',
    'assets/avatar-images/avatar9/static.png',
    'assets/avatar-images/avatar10/static.png',
    'assets/avatar-images/avatar11/static.png',
    'assets/avatar-images/avatar12/static.png',
];

export const FORM_PLAYER_MOCK: FormPlayer = {
    name: 'test',
    imageAvatarUrl: AVATARS[0],
    stats: {
        health: DEFAULT_VALUE + ADDED_STAT_VALUE,
        speed: DEFAULT_VALUE,
        attack: DEFAULT_VALUE,
        defense: DEFAULT_VALUE,
    },
    dice4Value: DiceValue.Defense,
    dice6Value: DiceValue.Attack,
    startPointTileId: '1;1',
    inventory: [],
};

export const FORM_PLAYER_MOCK_2: FormPlayer = {
    name: 'test2',
    imageAvatarUrl: AVATARS[0],
    stats: {
        health: DEFAULT_VALUE + ADDED_STAT_VALUE,
        speed: DEFAULT_VALUE,
        attack: DEFAULT_VALUE,
        defense: DEFAULT_VALUE,
    },
    dice4Value: DiceValue.Defense,
    dice6Value: DiceValue.Attack,
    inventory: [],
};

export const FORM_PLAYER_MOCK_ITEM: FormPlayer = {
    name: 'test',
    imageAvatarUrl: AVATARS[0],
    stats: {
        health: DEFAULT_VALUE + ADDED_STAT_VALUE,
        speed: DEFAULT_VALUE,
        attack: DEFAULT_VALUE,
        defense: DEFAULT_VALUE,
    },
    dice4Value: DiceValue.Defense,
    dice6Value: DiceValue.Attack,
    startPointTileId: '1;1',
    baseStats: {
        health: DEFAULT_VALUE + ADDED_STAT_VALUE,
        speed: DEFAULT_VALUE,
        attack: DEFAULT_VALUE,
        defense: DEFAULT_VALUE,
    },
};

export const FORM_PLAYER_AI_MOCK: FormPlayer = {
    ...FORM_PLAYER_MOCK,
    type: AiType.Aggressive,
    name: 'JV-TEST',
    inventory: [],
    startPointTileId: '0;0',
    evadeRemaining: 2,
};

export const FORM_PLAYER_AI_MOCK_2: FormPlayer = {
    ...FORM_PLAYER_MOCK,
    type: AiType.Aggressive,
    name: 'JV-TEST2',
    inventory: [],
    startPointTileId: '1;1',
};

export const FORM_PLAYER_MOCK_2_2: FormPlayer = {
    ...FORM_PLAYER_MOCK,
    startPointTileId: '2;2',
};