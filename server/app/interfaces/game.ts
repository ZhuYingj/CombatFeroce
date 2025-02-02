import { Map } from './map';

export interface Game {
    id: string;
    name: string;
    size: number;
    mode: string;
    description: string;
    imageUrl: string;
    lastModified: Date;
    isVisible: boolean;
    nStartPoints: number;
    map?: Map;
}
