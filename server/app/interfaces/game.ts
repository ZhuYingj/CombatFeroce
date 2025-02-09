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

export enum Size {
    SMALL = 10,
    MEDIUM = 15,
    LARGE = 20,
}
