import { Tile } from './tile';

export interface Game {
    id: string; // MongoDB ID
    name: string;
    size: number;
    mode: string;
    description: string;
    imageUrl: string;
    lastModified: Date;
    isVisible: boolean;
    nStartPoints: number;
    map?: Tile[];
}
