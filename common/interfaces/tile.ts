import { GameItem } from '../../client/src/app/interfaces/game-item';
import { TileTypes } from '../enums/tile-type';
import { Point } from './point';

export interface Tile {
    id: string;
    type: TileTypes;
    position: Point;
    hasObject: boolean;
    object?: GameItem;
    image: string;
}
