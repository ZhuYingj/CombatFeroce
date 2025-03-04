export interface FormPlayer {
    name: string;
    imageAvatarUrl: string;
    stats: Stats;
    dice4Value: string;
    dice6Value: string;
}

export interface Stats {
    health: number;
    speed: number;
    attack: number;
    defense: number;
}

export enum BonusValue {
    HP = 'health',
    SPEED = 'speed',
}

export enum DiceValue {
    ATTACK = 'attack',
    DEFENSE = 'defense',
}

export const DEFAULT_VALUE = 4;
export const ADDED_STAT_VALUE = 2;
export const NB_AVATAR = 12;
