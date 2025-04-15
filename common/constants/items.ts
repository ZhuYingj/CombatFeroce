import { GameItemTypes } from "../enums/game-item-types";
import { GameItem } from "../interfaces/game-item";

export const ITEMS: GameItem[] = [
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

export const FLAG = {
    id: 9,
    name: 'Drapeau',
    type: GameItemTypes.Flag,
    description: 'Le drapeau pour le mode CTF',
    imagePath: 'assets/items/flag.png',
};