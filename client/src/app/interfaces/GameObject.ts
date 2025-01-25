export interface GameItem {
    id: number;
    name: string;
    type: 'attribute' | 'condition' | 'functionality' | 'flag';
    description: string;
    affectsAttribute?: boolean; 
    condition?: (state: any) => boolean; 
    modifyGame?: () => void; 
    imagePath:string;
  }