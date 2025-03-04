import { GameItem } from '../client/src/app/interfaces/game-item';
import { Point } from '@common/point';
import { TileTypes } from '@common/tile-type';

export interface Tile {
    id: string;
    type: TileTypes;
    position: Point;
    hasObject: boolean;
    object?: GameItem;
    image: string;
}
