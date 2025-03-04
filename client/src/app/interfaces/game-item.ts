import { Point } from '@common/point';
import { GameItemTypes } from '@common/game-item-types';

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
