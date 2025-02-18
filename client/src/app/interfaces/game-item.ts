import { Point } from './../../../../common/point';

export enum GameItemTypes {
    ATTRIBUTE = 'attribute',
    CONDITION = 'condition',
    FUNCTIONALITY = 'functionality',
    FLAG = 'flag',
    RANDOM = 'random',
    STARTPOINT = 'startpoint',
}
export interface GameItem {
    id: number;
    name: string;
    type: GameItemTypes;
    description: string;
    affectsAttribute?: boolean;
    condition?: (state: unknown) => boolean;
    modifyGame?: () => void;
    imagePath: string;
    position?: Point;
    isPlaced?: boolean;
}
