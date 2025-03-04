import { Point } from './../../../../common/point';
import { GameItem } from './game-item';

export enum TileTypes {
    GENERIC = 'generic',
    WATER = 'water',
    DOOR_OPEN = 'door_open',
    DOOR_CLOSED = 'door_closed',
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
