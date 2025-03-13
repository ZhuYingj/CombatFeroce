import { GameMode } from "../enums/game-mode";
import { MapSize } from "../enums/map-size";
import { Game } from "../interfaces/game";
import { Lobby } from "../interfaces/lobby";
import { FORM_PLAYER_MOCK } from "./form-player-constants";
import { MIN_PLAYERS } from "./constants";
const MAX_PLAYERS = 6;

export const MOCK_GAME: Game = {
        id: '1',
        name: 'testGame',
        size: MapSize.SMALL,
        mode: GameMode.CLASSIC,
        description: 'test',
        imageUrl: '',
        lastModified: new Date(),
        isVisible: true,
        nStartPoints: 0,
        map: [],
    };

export const MOCK_LOBBY: Lobby = {
        code: '0000',
        players: [FORM_PLAYER_MOCK],
        isLocked: false,
        host: FORM_PLAYER_MOCK.name,
        game: MOCK_GAME,
        minPlayers: MIN_PLAYERS,
        maxPlayers: MAX_PLAYERS,

};
