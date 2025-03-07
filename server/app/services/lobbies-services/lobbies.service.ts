import { Service } from 'typedi';
import { DatabaseService } from '@app/services/database-services/database.service';
import { Lobby } from '@common/lobby';
import { FormPlayer } from '../../../../client/src/app/interfaces/form-player';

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
        return await this.lobbiesCollection.findOne({ code: lobbyCode });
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

    async createLobby(listPlayers : FormPlayer[]) {
        try {
            const code = await this.generateUniqueLobbyCode();
            const newLobby: Lobby = {
                code,  
                players: listPlayers,
                isLocked: false,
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

    async updateLobby(lobby: Lobby) {
        await this.lobbiesCollection.findOneAndUpdate(
            { code: lobby.code },
            {
                $set: {
                    players : lobby.players,
                },
            },
        );
    }

    async updateLobbyAccesibility(lobbyCode: string, visibility: Partial<{ [key: string]: boolean }>) {
        const updatedGame = await this.lobbiesCollection.findOneAndUpdate({ code: lobbyCode }, { $set: visibility }, { returnDocument: 'after' });
        return Boolean(updatedGame);
    }
}
