import { ADDED_STAT_VALUE, DEFAULT_VALUE } from '@app/constants/form-player-constants';
import { DiceValue } from '@app/enums/form-player-enum';
import { FormPlayer } from '@app/interfaces/form-player';

export const FORM_PLAYER: FormPlayer = {
    name: 'test',
    imageAvatarUrl: 'assets/avatar1.jpg',
    stats: {
        health: DEFAULT_VALUE + ADDED_STAT_VALUE,
        speed: DEFAULT_VALUE,
        attack: DEFAULT_VALUE,
        defense: DEFAULT_VALUE,
    },
    dice4Value: DiceValue.DEFENSE,
    dice6Value: DiceValue.ATTACK,
};
