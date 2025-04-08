import { TileTypes } from '../enums/tile-type';
import { GameItem } from '../../client/src/app/interfaces/game-item';
import { FormPlayer } from './form-player';
import { Tile } from './tile';

export function applyItemEffect(
    item: GameItem,
    player: FormPlayer,
    context?: { tile?: Tile; opponent?: FormPlayer }
): void {
    switch (item.name) {
        case 'Potion de vitesse':
            player.stats.speed += 2;
            player.stats.health -= 1;
            break;

        case 'Bouclier':
            player.stats.defense += 2;
            player.stats.speed -= 1;
            break;

        case 'Clé magique':
            if (context?.opponent?.stats?.battlesWon !== undefined && player.stats.battlesWon !== undefined && context.opponent.stats.battlesWon > player.stats.battlesWon) {
                player.stats.attack += 1;
            }
            break;

        case 'Épée':
            if (context?.tile?.type === TileTypes.Water) {
                player.stats.attack += 2;
            }
            break;

        case 'Crystal de pouvoir':
            player.hasCrystal = true;
            break;
        case 'Piège':
            if (player.stats.evadeCount !== undefined) {
                player.stats.evadeCount += 1;
            }
            break;
    }
}
