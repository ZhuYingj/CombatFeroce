import { FormPlayer } from '../../client/src/app/interfaces/form-player';
import { Game } from './game';
export interface Lobby {
    code: string,
    players: FormPlayer[],
    isLocked: boolean,
    host: string,
    game: Game,
}
