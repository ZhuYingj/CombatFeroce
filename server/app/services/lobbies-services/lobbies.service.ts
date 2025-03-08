import { DatabaseService } from '@app/services/database-services/database.service';
import { Game } from '@common/interfaces/game';
import { Lobby } from '@common/interfaces/lobby';
import { Service } from 'typedi';
import { FormPlayer } from '../../../../client/src/app/interfaces/form-player';

const CODE_LENGTH = 4;
const BASE_DECIMAL = 10;
const MAX_PLAYER = 5;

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
        let uniqueCode : string;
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
        const shouldLock = newLobbyPlayers.length === 5;
        const updatedLobby = await this.lobbiesCollection.findOneAndUpdate(
            { code: lobby.code },
            {
                $set: { players: newLobbyPlayers, isLocked: shouldLock},
            }
        );
        return Boolean(updatedLobby);
    }

    async createLobby(player : FormPlayer, game: Game) {
        try {
            const code = await this.generateUniqueLobbyCode();
            const newLobby: Lobby = {
                code,  
                players: [player],
                isLocked: false,
                host: player.name,
                game: game,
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
        /*
        const nameOccurrences = lobby.players.filter(player => 
            player.name.startsWith(newPlayer.name)
        ).length;

        let uniqueName = newPlayer.name.split("-")[0];
        let highestIndex = 1;
        if(nameOccurrences > 0) {
            for(const player of lobby.players) {
                let indexValue = parseInt(player.name.split("-")[1]);
                if(indexValue > highestIndex) {
                    highestIndex = indexValue;
                }
            }
            uniqueName+= `-${highestIndex + 1}`;
        } else {
            uniqueName = newPlayer.name;
        } */

        let uniqueName = newPlayer.name.split("-")[0];
        let usedIndices = [];

        for (const player of lobby.players) {
            if (player.name.startsWith(uniqueName)) {
                let indexValue = parseInt(player.name.split("-")[1]);
                if (!isNaN(indexValue)) {
                    usedIndices.push(indexValue);
                }
            }
        }

        usedIndices.sort((a, b) => a - b);

        let nextIndex = 1;
        for (let i = 0; i < usedIndices.length; i++) {
            if (usedIndices[i] !== nextIndex) {
                break;
            }
            nextIndex++;
        }

        uniqueName += `-${nextIndex}`;

        newPlayer.name = uniqueName; 

        const newLobbyPlayers = [...lobby.players, newPlayer];
        const shouldLock = newLobbyPlayers.length === MAX_PLAYER;
        const updatedLobby = await this.lobbiesCollection.findOneAndUpdate(
            { code: lobby.code },
            {
                $set: { players: newLobbyPlayers, isLocked: shouldLock },
            }
        );
        return Boolean(updatedLobby);
    }

    lobbyValidation(lobby: Lobby) {
        if (lobby.isLocked) {
            throw new Error('Le lobby est bloqué, vous ne pouvez pas rejoindre');
        }
        if (lobby.players.length >= MAX_PLAYER) {
            throw new Error('Le lobby est rempli, vous ne pouvez pas rejoindre');
        }
    }

    async updateLobbyAccesibility(lobbyCode: string, visibility: Partial<{ [key: string]: boolean }>) {
        const updatedGame = await this.lobbiesCollection.findOneAndUpdate({ code: lobbyCode }, { $set: visibility }, { returnDocument: 'after' });
        return Boolean(updatedGame);
    }
}
