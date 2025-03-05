import { Tile } from './tile';
import { MapSize } from './map-size';
import { GameMode } from './game-mode';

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
