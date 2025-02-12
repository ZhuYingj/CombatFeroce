export interface FormPlayer {
    name: string;
    imageAvatarUrl: string;
    stats: {
        vie: number;
        rapidite: number;
        attaque: number;
        defense: number;
    };
    dice4Value: string;
    dice6Value: string;
}

export enum BonusValue {
    HP = 'vie',
    SPEED = 'rapidite',
}
  
export enum DiceValue {
    ATTACK = 'attaque',
    DEFENSE = 'defense',
}

export const DEFAULT_VALUE = 4;
export const ADDED_STAT_VALUE = 2;
export const NB_AVATAR = 12;
