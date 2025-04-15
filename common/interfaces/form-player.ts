import { GameItem } from '../interfaces/game-item';

export interface FormPlayer {
    name: string;
    imageAvatarUrl: string;
    stats: Stats;
    dice4Value: string;
    dice6Value: string;
    isAffectedByIce?: boolean;
    startPointTileId?: string;
    inventory?: GameItem[];
    hasCrystal?: boolean;
    hasSword?: boolean;
    baseStats?: Stats;
    type?: string;
    actionsRemaining?: number;
    evadeRemaining?: number;
}

export interface Stats {
    health: number;
    maxHealth?: number;
    speed: number;
    attack: number;
    defense: number;
    movement?: number;
    battlesWon? : number;
    battleCount?: number;
    evadeCount?: number;
    defeatCount?: number;
    totalHealthLost?: number;
    totalDamageDealt?: number;
    totalItemsPicked?: number;
    percentageTilesVisited?: number;
    tilesVisitedCount?: number;
}

export function changePlayerAnimation(player: FormPlayer, animation: string) {
    const imagePathParts = player.imageAvatarUrl.split('/');
    imagePathParts[3] = animation;
    player.imageAvatarUrl = imagePathParts.join('/');
}