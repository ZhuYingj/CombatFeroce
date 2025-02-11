
import { Tile } from './tile';

export interface Map {
    width: number;
    height: number;
    tiles: Tile[][];
}