import { Map } from './map';

export interface Game {
    id: string; // MongoDB ID
    name: string;
    size: Size;
    mode: string;
    description: string;
    imageUrl: string;
    lastModified: Date;
    isVisible: boolean;
    nStartPoints: number;
    map?:Map,
}

export enum Size {
    SMALL = 10,
    MEDIUM = 15,
    LARGE = 20,
}