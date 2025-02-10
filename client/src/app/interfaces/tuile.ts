import { GameItem } from './game-item';
import { Point } from './Point';


export interface Tuile{
    id:string;
    type: 'generic' | 'water' | 'door' | 'ice' | 'wall';
    position:Point;
    hasObject:boolean;
    object?:GameItem;
    image: string; 
} 
