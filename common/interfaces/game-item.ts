import { AiType } from '@common/enums/form-player-enum';
import { GameItemTypes } from '../enums/game-item-types';
import { FormPlayer } from './form-player';
import { Point } from './point';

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

export function getItemPriority(player: FormPlayer, item: GameItem): number {
    if (player.type === AiType.Aggressive) {
        switch(item.id) {
            case 1:
                return 3;
            case 2:
                return 1;
            case 3:
                return 2;
            case 4:
                return 4;
            case 5:
                return 1;
            default:
                return 0;
        }
    }
    else {
        switch(item.id) {
        case 1:
            return 1;
        case 2:
            return 4;
        case 3:
            return 2;
        case 4:
            return 3;
        case 5:
            return 2;
        default:
            return 0;
        }
    }
}
