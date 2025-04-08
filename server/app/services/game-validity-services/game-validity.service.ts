import { GamesService } from '@app/services/games-services/games.service';
import { MAX_GAME_DESCRIPTION_LENGTH, MAX_GAME_NAME_LENGTH } from '@common/constants/constants';
import { Game } from '@common/interfaces/game';
import { Service } from 'typedi';

@Service()
export class GameValidityService {
    constructor(private readonly gamesService: GamesService) {}

    async validateGame(game: Game): Promise<string[]> {
        const errors: string[] = [];

        this.validateGameName(game, errors);
        await this.checkGameNameExists(game, errors);
        this.validateGameDescription(game, errors);
        await this.checkMapValidity(game, errors);
        return errors;
    }

    private async checkMapValidity(game: Game, errors: string[]): Promise<void> {
        await this.gamesService.isValidMap(game, errors);
    }

    private async checkGameNameExists(game: Game, errors: string[]): Promise<void> {
        const gameNameExists = await this.gamesService.getGameByName(game.name);
        if (!gameNameExists) return;

        const isNewGame = game.id === '';
        const isSameNameDifferentId = game.name === gameNameExists.name && game.id !== gameNameExists.id;
        
        if (isNewGame || isSameNameDifferentId) {
            errors.push(' Un jeu avec ce nom existe déjà');
        }
    }

    private validateGameName(game: Game, errors: string[]): void {
        if (!game.name || game.name.length > MAX_GAME_NAME_LENGTH) {
            errors.push(' Le nom du jeu doit être entre 1 et 20 caractères');
        }
        if (game.name && game.name.trim().length === 0) {
            errors.push(' Le nom du jeu ne peut pas être vide ou contenir uniquement des espaces');
        }
    }

    private validateGameDescription(game: Game, errors: string[]): void {
        if (game.description && game.description.trim().length === 0) {
            errors.push(' La description du jeu ne peut pas être vide ou contenir uniquement des espaces');
        }
        if (!game.description || game.description.length > MAX_GAME_DESCRIPTION_LENGTH) {
            errors.push(' La description du jeu doit être entre 0 et 150 caractères');
        }
    }
}
