import { ObjectId } from 'mongodb';
import { Tile } from './tile';

export interface Game {
    id: string; // MongoDB ID
    name: string;
    size: MapSize;
    mode: string;
    description: string;
    imageUrl: string;
    lastModified: Date;
    isVisible: boolean;
    nStartPoints: number;
    map?: Tile[];
}

export enum MapSize {
    SMALL = 10,
    MEDIUM = 15,
    LARGE = 20,
}
