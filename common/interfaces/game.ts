import { GameMode } from '../enums/game-mode';
import { MapSize } from '../enums/map-size';
import { Tile } from './tile';

export interface Game {
    id: string;
    name: string;
    size: MapSize;
    mode: GameMode | '';
    description: string;
    imageUrl: string;
    lastModified: Date;
    isVisible: boolean;
    nStartPoints: number;
    map: Tile[];
}
