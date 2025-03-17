import { VIRTUAL_PLAYERS_NAMES } from '@app/constants/virtual-player';
import { DatabaseService } from '@app/services/database-services/database.service';
import { MIN_PLAYERS } from '@common/constants/constants';
import { AVATARS, DEFAULT_VALUE } from '@common/constants/form-player-constants';
import { BonusValue, DiceValue } from '@common/enums/form-player-enum';
import { GameItemTypes } from '@common/enums/game-item-types';
import { MapSize } from '@common/enums/map-size';
import { FormPlayer, Stats } from '@common/interfaces/form-player';
import { Game } from '@common/interfaces/game';
import { Lobby } from '@common/interfaces/lobby';
import { Service } from 'typedi';

const CODE_LENGTH = 4;
const BASE_DECIMAL = 10;

@Service()
export class LobbiesService {
    private lobbiesListName = 'LOBBIES';

    constructor(private dbService: DatabaseService) {
        this.dbService.start();
    }

    get lobbiesCollection() {
        return this.dbService.db.collection(this.lobbiesListName);
    }

    async getAllLobbies() {
        return await this.lobbiesCollection.find().toArray();
    }

    async getLobbyByCode(lobbyCode: string) {
        return await this.lobbiesCollection.findOne<Lobby>({ code: lobbyCode });
    }

    async generateUniqueLobbyCode(): Promise<string> {
        let uniqueCode: string;
        let exists;
        do {
            uniqueCode = '';
            for (let i = 0; i < CODE_LENGTH; i++) {
                uniqueCode += Math.floor(Math.random() * BASE_DECIMAL);
            }
            exists = await this.getLobbyByCode(uniqueCode);
        } while (exists);

        return uniqueCode;
    }

    async kickPlayerFromLobby(lobby: Lobby, player: FormPlayer) {
        const newLobbyPlayers = lobby.players.filter((p) => p.name !== player.name);
        let shouldLock;
        shouldLock = newLobbyPlayers.length === lobby.maxPlayers ? (shouldLock = true) : (shouldLock = lobby.isLocked);
        const updatedLobby = await this.lobbiesCollection.findOneAndUpdate(
            { code: lobby.code },
            {
                $set: { players: newLobbyPlayers, isLocked: shouldLock },
            },
        );
        return Boolean(updatedLobby);
    }

    async disconnectGuest(lobbyCode: string, player: FormPlayer) {
        const lobby = await this.getLobbyByCode(lobbyCode);
        const newLobbyPlayers = lobby.players.filter((p) => p.name !== player.name);
        let shouldLock;
        shouldLock = newLobbyPlayers.length === lobby.maxPlayers ? (shouldLock = true) : (shouldLock = lobby.isLocked);
        await this.lobbiesCollection.findOneAndUpdate(
            { code: lobby.code },
            {
                $set: { players: newLobbyPlayers, isLocked: shouldLock },
            },
        );
    }
   

    async createLobby(player : FormPlayer, game: Game) {
        try {
            const code = await this.generateUniqueLobbyCode();
            let maxPlayers: number;

            const startPointTiles = game.map.filter(tile => tile.object?.type === GameItemTypes.STARTPOINT);
            const randomIndex = Math.floor(Math.random() * startPointTiles.length);
            startPointTiles[randomIndex].player = player;

            switch (game.size) {
                case MapSize.SMALL:
                    maxPlayers = 2;
                    break;
                case MapSize.MEDIUM:
                    maxPlayers = 4;
                    break;
                case MapSize.LARGE:
                    maxPlayers = 6;
                    break;
            }
            const newLobby: Lobby = {
                code,  
                players: [player],
                isLocked: false,
                host: player.name,
                game: game,
                minPlayers: MIN_PLAYERS,
                maxPlayers: maxPlayers,
            };
            await this.lobbiesCollection.insertOne(newLobby);
            return newLobby;
        } catch (error) {
            return null;
        }
    }

    async deleteLobby(lobbyCode: string) {
        const result = await this.lobbiesCollection.deleteOne({ code: lobbyCode });
        return Boolean(result.deletedCount);
    }

    async updateLobbyPlayers(lobby: Lobby, newPlayer: FormPlayer) {
        this.lobbyValidation(lobby);

        this.assignPlayerToStartTile(lobby, newPlayer);
        
        let uniqueName = newPlayer.name.split("-")[0];
        let usedIndex = [];
        for (const player of lobby.players) {
            if (player.name.startsWith(uniqueName)) {
                let indexValue = parseInt(player.name.split("-")[1]);
                if (!isNaN(indexValue)) 
                    usedIndex.push(indexValue);         
            }
        }
        let availableIndex = 2;
        if (usedIndex.length > 0) {
            usedIndex.sort((a, b) => a - b);
            for (let i = 0; i < usedIndex.length; i++) {
                if (usedIndex[i] !== availableIndex) break;
                availableIndex++;
            }
        } 
        if (lobby.players.some(player => player.name.split("-")[0] === uniqueName)) {
            newPlayer.name = `${uniqueName}-${availableIndex}`;
        }
        const newLobbyPlayers = [...lobby.players, newPlayer];
        let shouldLock;
        shouldLock = newLobbyPlayers.length === lobby.maxPlayers ? shouldLock = true : shouldLock = lobby.isLocked;
        const updatedLobby = await this.lobbiesCollection.findOneAndUpdate({ code: lobby.code },
            {
                $set: { players: newLobbyPlayers, isLocked: shouldLock, game: lobby.game },
            }
        );
        return Boolean(updatedLobby);
    }

    lobbyValidation(lobby: Lobby) {
        if (lobby.players.length >= lobby.maxPlayers) throw new Error('Le lobby est rempli, vous ne pouvez pas rejoindre');
        if (lobby.isLocked) throw new Error('Le lobby est bloqué, vous ne pouvez pas rejoindre');
    }

    async updateLobbyAccesibility(lobbyCode: string, visibility: Partial<{ [key: string]: boolean }>) {
        const updatedGame = await this.lobbiesCollection.findOneAndUpdate({ code: lobbyCode }, { $set: visibility }, { returnDocument: 'after' });
        return Boolean(updatedGame);
    }

    async addVirtualPlayer(lobby: Lobby) {
        const availableNames = VIRTUAL_PLAYERS_NAMES.filter((name) => !lobby.players.some((player) => player.name === name));
        const randomName = availableNames[Math.floor(Math.random() * availableNames.length)];

        const availableAvatars = AVATARS.filter((avatar) => !lobby.players.some((player) => player.imageAvatarUrl === avatar));
        const randomAvatar = availableAvatars[Math.floor(Math.random() * availableAvatars.length)];

        const stats: Stats = {
            health: DEFAULT_VALUE,
            speed: DEFAULT_VALUE,
            attack: DEFAULT_VALUE,
            defense: DEFAULT_VALUE,
        };

        const statNames = [DiceValue.ATTACK, DiceValue.DEFENSE, BonusValue.HP, BonusValue.SPEED] as const;
        const randomStat = statNames[Math.floor(Math.random() * statNames.length)];
        stats[randomStat] += 2;
        const [dice4Value, dice6Value] =
            randomStat === DiceValue.ATTACK ? [DiceValue.ATTACK, DiceValue.DEFENSE] : [DiceValue.DEFENSE, DiceValue.ATTACK];

        const virtualPlayer: FormPlayer = {
            name: randomName,
            imageAvatarUrl: randomAvatar,
            stats,
            dice4Value,
            dice6Value,
        };
        
        const newLobbyPlayers = [...lobby.players, virtualPlayer];
        const shouldLock = newLobbyPlayers.length === lobby.maxPlayers;

        this.assignPlayerToStartTile(lobby, virtualPlayer);

        const updatedGame = await this.lobbiesCollection.findOneAndUpdate(
            { code: lobby.code },
            {
                $set: { players: newLobbyPlayers, isLocked: shouldLock, game: lobby.game},
            },
            { returnDocument: 'after' },
        );
        return Boolean(updatedGame);
    }

    private assignPlayerToStartTile(lobby: Lobby, player: FormPlayer) {
        const availableStartTiles = lobby.game.map.filter(tile => 
            tile.object?.type === GameItemTypes.STARTPOINT && !tile.player
        );
        let randomIndex = Math.floor(Math.random() * availableStartTiles.length);
        availableStartTiles[randomIndex].player = player;
    }
    
}
