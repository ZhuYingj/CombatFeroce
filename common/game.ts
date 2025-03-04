import { Tile } from './tile';
import { MapSize } from './map-size';

export interface Game {
    id: string;
    name: string;
    size: MapSize;
    mode: string;
    description: string;
    imageUrl: string;
    lastModified: Date;
    isVisible: boolean;
    nStartPoints: number;
    map: Tile[];
}
