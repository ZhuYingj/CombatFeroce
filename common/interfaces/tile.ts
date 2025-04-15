import { TileTypes } from '../enums/tile-type';
import { FormPlayer } from './form-player';
import { GameItem } from './game-item';
import { Point } from './point';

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

export function getCostTile(tile:Tile, player:FormPlayer, ignoreDoors: boolean = false): number {
    switch(tile.type){
        case TileTypes.Generic:
            return 1;
        case TileTypes.DoorOpen:
            return 1;
        case TileTypes.Ice:
            return 0;
        case TileTypes.Water:
            if (player && player.hasCrystal)
                return 0;
            else
                return 2;
        case TileTypes.Wall:
            return -1;
        case TileTypes.None:
            return -1;
        case TileTypes.DoorClosed:
            return ignoreDoors ? 0 : -1;
    }
}