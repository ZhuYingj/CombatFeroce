import { FormPlayer } from './form-player';
import { Game } from './game';
export interface Lobby {
    code: string,
    players: FormPlayer[],
    isLocked: boolean,
    host: string,
    game: Game,
    minPlayers: number,
    maxPlayers: number,
}

export interface InGameLobby{
    lobby: Lobby,
    currentPlayerIndex: number,
}
