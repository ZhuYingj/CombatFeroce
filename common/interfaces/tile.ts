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
    visited?: boolean;
    doorUsed?: boolean;
}

export function getCostTile(tile:Tile,player:FormPlayer): number {
    switch(tile.type){
        case TileTypes.Generic:
            return 1;
        case TileTypes.DoorOpen:
            return 1;
        case TileTypes.Ice:
            return 0;
        case TileTypes.Water:
            if (player.hasCrystal)
                return 0;
            else
                return 2;
        case TileTypes.Wall:
            return -1;
        case TileTypes.None:
            return -1;
        case TileTypes.DoorClosed:
            return -1;
    }
}