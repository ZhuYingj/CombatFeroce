export interface FormPlayer {
    name: string;
    imageAvatarUrl: string;
    stats: Stats;
    dice4Value: string;
    dice6Value: string;
    isAffectedByIce?: boolean;
}

export interface Stats {
    health: number;
    speed: number;
    attack: number;
    defense: number;
    movement?: number;
    battlesWon? : number;
}
