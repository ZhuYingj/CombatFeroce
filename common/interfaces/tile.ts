import { GameItem } from '../../client/src/app/interfaces/game-item';
import { TileTypes } from '../enums/tile-type';
import { Point } from './point';
import { FormPlayer } from './form-player';

export interface Tile {
    id: string;
    type: TileTypes;
    position: Point;
    hasObject: boolean;
    object?: GameItem;
    image: string;
    player?:FormPlayer;
}

export function getCostTile(tile:Tile):number{
    switch(tile.type){
        case TileTypes.GENERIC:
            return 1;
        case TileTypes.DOOR_OPEN:
            return 1;
        case TileTypes.ICE:
            return 0;
        case TileTypes.WATER:
            return 2;
        case TileTypes.WALL:
            return -1;
        case TileTypes.NONE:
            return -1;
        case TileTypes.DOOR_CLOSED:
            return -1;
    }
}