import { Point } from "./Point";

export interface GameItem {
    id: number;
    name: string;
    type: 'attribute' | 'condition' | 'functionality' | 'flag' | 'random';
    description: string;
    affectsAttribute?: boolean; 
    condition?: (state: any) => boolean; 
    modifyGame?: () => void; 
    imagePath:string;
    position?:Point;
  }