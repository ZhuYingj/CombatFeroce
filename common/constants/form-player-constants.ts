import { DiceValue } from '../enums/form-player-enum';
import { FormPlayer } from '../interfaces/form-player';

export const DEFAULT_VALUE = 4;
export const ADDED_STAT_VALUE = 2;
export const NB_AVATAR = 12;
/*
export const AVATARS = [
    'assets/test.gif',
    'assets/avatar2.jpg',
    'assets/avatar3.png',
    'assets/avatar4.png',
    'assets/avatar5.png',
    'assets/avatar6.png',
    'assets/avatar7.png',
    'assets/avatar8.png',
    'assets/avatar9.png',
    'assets/avatar10.jpg',
    'assets/avatar11.png',
    'assets/avatar12.png',
]; */

export const AVATARS = [
    'assets/test.gif',
    'assets/test.gif',
    'assets/test.gif',
    'assets/test.gif',
    'assets/test.gif',
    'assets/test.gif',
    'assets/test.gif',
    'assets/test.gif',
    'assets/test.gif',
    'assets/test.gif',
    'assets/test.gif',
    'assets/test.gif',
];

export const FORM_PLAYER_MOCK: FormPlayer = {
    name: 'test',
    imageAvatarUrl: 'assets/avatar1.jpg',
    stats: {
        health: DEFAULT_VALUE + ADDED_STAT_VALUE,
        speed: DEFAULT_VALUE,
        attack: DEFAULT_VALUE,
        defense: DEFAULT_VALUE,
    },
    dice4Value: DiceValue.Defense,
    dice6Value: DiceValue.Attack,
};

export const FORM_PLAYER_MOCK_2: FormPlayer = {
    name: 'test2',
    imageAvatarUrl: 'assets/avatar1.jpg',
    stats: {
        health: DEFAULT_VALUE + ADDED_STAT_VALUE,
        speed: DEFAULT_VALUE,
        attack: DEFAULT_VALUE,
        defense: DEFAULT_VALUE,
    },
    dice4Value: DiceValue.Defense,
    dice6Value: DiceValue.Attack,
};

export const FORM_PLAYER_AI_MOCK: FormPlayer = {
    ...FORM_PLAYER_MOCK,
    name: 'AI-TEST',
};

