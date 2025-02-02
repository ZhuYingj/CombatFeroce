import { GameItem } from './GameObject';
import { Point } from './Point';

export interface Tile {
    id: string;
    type: 'generic' | 'water' | 'door' | 'ice' | 'wall';
    position: Point;
    hasObject: boolean;
    object?: GameItem;
    image: string;
} 
