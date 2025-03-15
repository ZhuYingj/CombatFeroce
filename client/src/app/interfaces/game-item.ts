import { GameItemTypes } from '@common/enums/game-item-types';
import { Point } from '@common/interfaces/point';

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
