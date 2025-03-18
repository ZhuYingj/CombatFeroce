
import { MIN_PLAYERS } from "@common/constants/constants";
import { FORM_PLAYER_MOCK } from "@common/constants/form-player-constants";
import { GameItemTypes } from "@common/enums/game-item-types";
import { GameMode } from "@common/enums/game-mode";
import { MapSize } from "@common/enums/map-size";
import { TileTypes } from "@common/enums/tile-type";
import { Stats } from "@common/interfaces/form-player";
import { Game } from "@common/interfaces/game";
import { Lobby } from "@common/interfaces/lobby";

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
export const MOCK_MAP = [
        { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
        { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
        { type: TileTypes.GENERIC, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
        {
            type: TileTypes.GENERIC,
            position: { x: 1, y: 1 },
            hasObject: true,
            object: {
                type: GameItemTypes.STARTPOINT,
                id: 0,
                name: '',
                description: '',
                imagePath: '',
            },
            image: '',
            id: '1;1',
        },
    ];
export const MOCK_PLAYER= { name: 'smolder', imageAvatarUrl: '../assets/avatar1.jpg', stats: {} as Stats, dice4Value: '', dice6Value: '' };
export const MOCK_TILE_PLAYER = { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0', player: MOCK_PLAYER };

export const MOCK_MAP_PLAYERS = [
        { type: TileTypes.GENERIC, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0', player: MOCK_PLAYER },
        { type: TileTypes.GENERIC, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1', player: undefined as any },
        { type: TileTypes.GENERIC, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
        {
            type: TileTypes.GENERIC,
            position: { x: 1, y: 1 },
            hasObject: true,
            object: {
                type: GameItemTypes.STARTPOINT,
                id: 0,
                name: '',
                description: '',
                imagePath: '',
            },
            image: '',
            id: '1;1',
        },
    ];


