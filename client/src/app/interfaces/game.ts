import { Map } from './map';

export interface Game {
    id: string; // MongoDB ID
    name: string;
    size: string;
    mode: string;
    description: string;
    imageUrl: string;
    lastModified: Date;
    isVisible: boolean;
    nStartPoints: number;
    map?:Map[],
}
