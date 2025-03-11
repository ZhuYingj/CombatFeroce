import { GameItem } from '../client/src/app/interfaces/game-item';
import { Point } from './point';
import { TileTypes } from './tile-type';

export interface Tile {
    id: string;
    type: TileTypes;
    position: Point;
    hasObject: boolean;
    object?: GameItem;
    image: string;
}
