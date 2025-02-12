import { GameItem } from './game-object';
import { Point } from './point';

export enum TileTypes {
    GENERIC = 'generic',
    WATER = 'water',
    DOOROPEN = 'dooropen',
    DOORCLOSED = 'doorclosed',
    ICE = 'ice',
    WALL = 'wall',
    NONE = '',
}

export interface Tile {
    id: string;
    type: TileTypes;
    position: Point;
    hasObject: boolean;
    object?: GameItem;
    image: string;
}
