import { FormPlayer } from '../../client/src/app/interfaces/form-player';
export interface Lobby {
    code: string,
    players: FormPlayer[],
    isLocked: boolean,
    host: string,
}
