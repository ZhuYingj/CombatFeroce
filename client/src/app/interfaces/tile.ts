import { GameItem } from './game-object';
import { Point } from './point';

export interface Tile {
    id: string;
    type: 'generic' | 'water' | 'door' | 'ice' | 'wall';
    position: Point;
    hasObject: boolean;
    object?: GameItem;
    image: string;
}
