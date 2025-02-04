import { Point } from './point';

export interface GameItem {
    id: number;
    name: string;
    type: 'attribute' | 'condition' | 'functionality' | 'flag' | 'random' | 'startpoint';
    description: string;
    affectsAttribute?: boolean;
    condition?: (state: unknown) => boolean;
    modifyGame?: () => void;
    imagePath: string;
    position?: Point;
}
