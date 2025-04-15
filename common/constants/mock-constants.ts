
import { MIN_PLAYERS } from "@common/constants/constants";
import { FORM_PLAYER_AI_MOCK, FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2, FORM_PLAYER_MOCK_2_2 } from "@common/constants/form-player-constants";
import { GameItemTypes } from "@common/enums/game-item-types";
import { GameMode } from "@common/enums/game-mode";
import { MapSize } from "@common/enums/map-size";
import { TileTypes } from "@common/enums/tile-type";
import { Game } from "@common/interfaces/game";
import { Lobby } from "@common/interfaces/lobby";
import { GET_REACHABLE_MAP, GET_SHORTEST_PATH_MAP, MOCK_STARTPOINT_MAP, MOCK_VALID_MAP_3, MOCK_VALID_MAP_4, PLAYER_NOT_ON_ICE, PLAYER_ON_ICE, TEST_MAP_CTF_AI, TWO_PLAYER_MAP } from "./mock-map-constants";

const MAX_PLAYERS = 6;

export const MOCK_ITEMS=[
    {
        id: 1,
        name: 'Potion de vitesse',
        type: GameItemTypes.Attribute,
        description: 'Une potion permettant de te donner de la vitesse!',
        affectsAttribute: true,
        imagePath: 'assets/items/potion.png',
    },
    {
        id: 2,
        name: 'Bouclier',
        type: GameItemTypes.Attribute,
        description: 'Un bouclier permettant de te défendre contre tes ennemis!',
        affectsAttribute: true,
        imagePath: 'assets/items/shield.png',
    },
    {
        id: 3,
        name: 'Clé magique',
        type: GameItemTypes.Condition,
        description: 'Une clé magique pour accéder aux portes de tes ennemis!',
        imagePath: 'assets/items/key.png',
    },
    {
        id: 4,
        name: 'Épée',
        type: GameItemTypes.Condition,
        description: 'Une épee permettant de combattre tes ennemis!',
        imagePath: 'assets/items/sword.png',
    },
    {
        id: 5,
        name: 'Crystal de pouvoir',
        type: GameItemTypes.Functionality,
        description: 'Un crystal permettant de bouster ton pouvoir!',
        imagePath: 'assets/items/crystal.png',
    },
    {
        id: 6,
        name: 'Piège',
        type: GameItemTypes.Functionality,
        description: 'Un piège permettant de capturer tes ennemis!',
        imagePath: 'assets/items/trap.png',
    },
    {
        id: 7,
        name: 'Objet aléatoire',
        type: GameItemTypes.Random,
        description: 'Objet aléatoire magique',
        imagePath: 'assets/items/random.png',
    },
    {
        id: 8,
        name: 'Point de départ',
        type: GameItemTypes.StartPoint,
        description: 'Point de départ',
        imagePath: 'assets/items/spawnpoint.png',
    },
];
export const GENERIC_TILE_MOCK = { 
    type: TileTypes.Generic,
    position: { x: 0, y: 0 },
    hasObject: false,
    image: '',
    id: '0;0',
};

export const MOCK_GAME: Game = {
    id: '1',
    name: 'testGame',
    size: MapSize.Small,
    mode: GameMode.Classic,
    description: 'test',
    imageUrl: '',
    lastModified: new Date(),
    isVisible: true,
    nStartPoints: 4,
    map: MOCK_VALID_MAP_3,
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

export const MOCK_GAME_CTF_AI: Game = {
    id: '1',
    name: 'testGameAi',
    size: MapSize.Small,
    mode: GameMode.Ctf,
    description: 'testGameAi',
    imageUrl: '',
    lastModified: new Date(),
    isVisible: true,
    nStartPoints: 2,
    map: TEST_MAP_CTF_AI,
};

export const MOCK_LOBBY_AI: Lobby = {
    code: '0000',
    players: [FORM_PLAYER_MOCK_2_2, FORM_PLAYER_AI_MOCK],
    isLocked: true,
    host: FORM_PLAYER_MOCK.name,
    game: MOCK_GAME_CTF_AI,
    minPlayers: MIN_PLAYERS,
    maxPlayers: MAX_PLAYERS,
}


export const MOCK_GAME_2: Game = {
    ...MOCK_GAME, id: '2', size: MapSize.Large, map: MOCK_VALID_MAP_4
};

export const MOCK_LOBBY_2: Lobby = {
    ...MOCK_LOBBY, code: '0001', game: MOCK_GAME_2
};

export const MOCK_MAP = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0' },
    { type: TileTypes.Generic, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1' },
    { type: TileTypes.Generic, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    {
        type: TileTypes.Generic,
        position: { x: 1, y: 1 },
        hasObject: true,
        object: {
            type: GameItemTypes.StartPoint,
            id: 0,
            name: '',
            description: '',
            imagePath: '',
        },
        image: '',
        id: '1;1',
        player: FORM_PLAYER_MOCK,
    },
];

export const MOCK_LOBBY_GET_REACHABLE: Lobby = {
    ...MOCK_LOBBY, game: { ...MOCK_GAME, map: GET_REACHABLE_MAP }
}

export const MOCK_LOBBY_SHORTEST_PATH: Lobby = {
    ...MOCK_LOBBY, game: { ...MOCK_GAME, map: GET_SHORTEST_PATH_MAP }
}

export const MOCK_LOBBY_PLAYER_ON_ICE: Lobby = {
    ...MOCK_LOBBY, game: { ...MOCK_GAME, map: PLAYER_ON_ICE }
}

export const MOCK_LOBBY_PLAYER_NOT_ON_ICE: Lobby = {
    ...MOCK_LOBBY, game: { ...MOCK_GAME, map: PLAYER_NOT_ON_ICE }
}

export const MOCK_LOBBY_TWO_PLAYERS: Lobby = {
    ...MOCK_LOBBY, players: [FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2], game: { ...MOCK_GAME, map: TWO_PLAYER_MAP }
}

export const MOCK_LOBBY_UPDATE: Lobby = {
    ...MOCK_LOBBY, players: [FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2], game: { ...MOCK_GAME, map: MOCK_STARTPOINT_MAP }
}

export const MOCK_PLAYER= { name: 'smolder', imageAvatarUrl: '../assets/avatar1.jpg', stats: {health: 4,
        speed: 5,
        attack: 4,
        defense: 4,
        movement: 5,
        battlesWon : 0} , dice4Value: '', dice6Value: '' };
export const  MOCK_TILE_ICE = { type: TileTypes.Ice, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0'};
export const  MOCK_TILE_ICE_WITH_PLAYER={ type: TileTypes.Ice, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0',player:MOCK_PLAYER};

export const MOCK_TILE_PLAYER = { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0', player: MOCK_PLAYER };
export const MOCK_TILE_NO_PLAYER = { type: TileTypes.Ice, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1', player: undefined as any};

export const MOCK_MAP_PLAYERS = [
    { type: TileTypes.Generic, position: { x: 0, y: 0 }, hasObject: false, image: '', id: '0;0', player: MOCK_PLAYER },
    { type: TileTypes.Generic, position: { x: 0, y: 1 }, hasObject: false, image: '', id: '0;1', player: undefined as any },
    { type: TileTypes.Generic, position: { x: 1, y: 0 }, hasObject: false, image: '', id: '1;0' },
    { type: TileTypes.Generic, position: { x: 1, y: 1 }, hasObject: true,object: {type: GameItemTypes.StartPoint,id: 0, name: '', description: '', imagePath: ''},image: '', id: '1;1',},
];
export const MOCK_GAME_PLAYERS: Game = {
    id: '1',
    name: 'testGame',
    size: MapSize.Small,
    mode: GameMode.Classic,
    description: 'test',
    imageUrl: '',
    lastModified: new Date(),
    isVisible: true,
    nStartPoints: 4,
    map: MOCK_MAP_PLAYERS,
};


export const MOCK_LOBBY_PLAYERS: Lobby = {
    code: '0000',
    players: [FORM_PLAYER_MOCK],
    isLocked: false,
    host: FORM_PLAYER_MOCK.name,
    game: MOCK_GAME_PLAYERS,
    minPlayers: MIN_PLAYERS,
    maxPlayers: MAX_PLAYERS,
};
        