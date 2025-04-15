import { AiType } from '@common/enums/form-player-enum';
import { TileTypes } from '@common/enums/tile-type';
import { GameItemTypes } from '../enums/game-item-types';
import { FormPlayer } from './form-player';
import { Point } from './point';
import { Tile } from './tile';

export interface GameItem {
    id: number;
    name: string;
    type: GameItemTypes;
    description: string;
    affectsAttribute?: boolean;
    condition?: (state: unknown) => boolean;
    modifyGame?: () => void;
    imagePath: string;
    position?: Point;
    isPlaced?: boolean;
}

export function applyItemEffect(item: GameItem, player: FormPlayer, opponent: FormPlayer, map: Tile[] = []) {
    switch (item.id) {
        case 1: // Potion
            player.stats.speed += 2;
            player.stats.health -= 1;
            break;
        case 2: // Bouclier
            player.stats.defense += 2;                  
            player.stats.speed -= 1;
            break;
        case 3: // Clé 
            if (player.stats.battlesWon !== undefined &&
                opponent?.stats?.battlesWon !== undefined &&
                opponent.stats.battlesWon > player.stats.battlesWon) {
                player.stats.attack += 1;
            }
            break;
        case 4: // Épée
            const currentTile = map.find(
                (t) => t.player?.name === player.name
            );
            if (currentTile?.type === TileTypes.Water) {
                player.stats.attack += 2;
            }
            break;
        case 5: // Crystal
            player.hasCrystal = true;
            break;
        default:
            break; 
        }
}

export function getItemPriority(player: FormPlayer, item: GameItem): number {
    if (player.type === AiType.Aggressive) {
        switch(item.id) {
            case 1:
                return 4;
            case 2:
                return 2;
            case 3:
                return 3;
            case 4:
                return 5;
            case 5:
                return 2;
            case 7:
                return 1;
            case 9:
                return 10;
            default:
                return 0;
        }
    }
    else {
        switch(item.id) {
        case 1:
            return 2;
        case 2:
            return 6;
        case 3:
            return 4;
        case 4:
            return 5;
        case 5:
            return 3;
        case 7:
            return 1;
        case 9:
            return 10;
        default:
            return 0;
        }
    }
}
