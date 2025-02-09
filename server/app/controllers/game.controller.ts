import { Game } from '@app/interfaces/game';
import { GamesService } from '@app/services/games.service';
import { Request, Response, Router } from 'express';
import { Service } from 'typedi';
import { StatusCodes } from 'http-status-codes';

const MAX_GAME_NAME_LENGTH = 20;
const MAX_GAME_DESCRIPTION_LENGTH = 150;

@Service()
export class GameController {
    router: Router;

    constructor(private readonly gamesService: GamesService) {
        this.configureRouter();
    }

    private configureRouter(): void {
        this.router = Router();

        this.router.get('/', async (req: Request, res: Response) => {
            try {
                const role = req.query.role;
                if (role === 'admin') {
                    const gameList = await this.gamesService?.getAllGames();
                    res.status(StatusCodes.OK).json(gameList);
                } else {
                    const publicGames = await this.gamesService?.getAllPublicGames();
                    res.status(StatusCodes.OK).json(publicGames);
                }
            } catch (error) {
                res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: 'Error fetching games', error });
            }
        });

        this.router.post('/validateMap', async (req: Request, res: Response) => {
            try {
                const game: Game = req.body;
                if (!game || !game.map) {
                    return res.status(StatusCodes.BAD_REQUEST).json({ valid: false, message: 'Invalid game data: Missing map or tiles' });
                }

                const isValid = await this.gamesService.isValidMap(game);

                return res.json({ valid: isValid, message: isValid ? 'Map is valid' : 'Map is invalid' });
            } catch (error) {
                return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ valid: false, message: 'Internal server error', error: error.message });
            }
        });

        this.router.get('/:id', async (req: Request, res: Response) => {
            try {
                const game = await this.gamesService.getGamebyId(req.params.id);
                if (game) {
                    return res.status(StatusCodes.OK).json(game);
                } else {
                    return res.status(StatusCodes.NOT_FOUND).json({ success: false, message: 'Game not found' });
                }
            } catch (error) {
                return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ success: false, error: error.message });
            }
        });

        this.router.get('/validity/:id', async (req: Request, res: Response) => {
            try {
                const gameId = req.params.id;
                const isAdmin = req.headers['x-is-admin'] === 'true';
                const isGameValid = await this.gamesService?.getGameValidity(gameId, isAdmin);
                res.json(isGameValid);
            } catch (error) {
                res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: 'Error checking game validity', error });
            }
        });

        this.router.post('/', async (req: Request, res: Response) => {
            try {
                const game: Game = req.body;
                const isValid = await this.gamesService.isValidMap(game);
                if (!isValid || !isValid.valid) {
                    return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'La carte de jeu ne respecte pas les regles.' });
                } else if (await this.gamesService.getGamebyId(game.id)) {
                    const updatedGame = await this.gamesService.updateGame(game);
                    return res.status(StatusCodes.OK).json(updatedGame);
                } else {
                    const addedGame = await this.gamesService.addGame(req.body);
                    return res.status(StatusCodes.CREATED).json(addedGame);
                }
            } catch (error) {
                return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ success: false, error: error.message });
            }
        });

        this.router.patch('/:id', async (req: Request, res: Response) => {
            try {
                const gameId = req.params.id;
                const newVisibility = req.body;
                const isSucessful = await this.gamesService.updateGameVisibilityById(gameId, newVisibility);
                if (!isSucessful) {
                    res.status(StatusCodes.NOT_FOUND).json({ message: 'Game not found' });
                } else {
                    res.status(StatusCodes.OK).json({ message: 'Game visibility changed successfuly' });
                }
            } catch (error) {
                res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ success: false, error: error.message });
            }
        });

        this.router.put('/:id', async (req: Request, res: Response) => {
            try {
                const updatedGame = await this.gamesService.updateGame(req.body);
                return res.status(StatusCodes.OK).json(updatedGame);
            } catch (error) {
                return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ success: false, error: error.message });
            }
        });

        this.router.delete('/:id', async (req: Request, res: Response) => {
            try {
                const deleted = await this.gamesService.deleteGame(req.params.id);
                if (deleted) {
                    return res.status(StatusCodes.OK).json(deleted);
                } else {
                    return res.status(StatusCodes.NOT_FOUND).json({ success: false, message: 'Game not found' });
                }
            } catch (error) {
                return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ success: false, error: error.message });
            }
        });

        this.router.delete('/:id', async (req: Request, res: Response) => {
            try {
                const deleted = await this.gamesService.deleteGame(req.params.id);
                if (deleted) {
                    return res.status(StatusCodes.OK).json(deleted);
                } else {
                    return res.status(StatusCodes.NOT_FOUND).json({ success: false, message: 'Game not found' });
                }
            } catch (error) {
                return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ success: false, error: error.message });
            }
        });

        this.router.post('/validate-game', async (req: Request, res: Response) => {
            let errors = '';
            const game = req.body;
            if (!game.name || game.name.length > MAX_GAME_NAME_LENGTH) {
                errors += '- Le nom du jeu doit être entre 0 et 20 caractères. \n';
            }
            if (!game.description || game.description.length > MAX_GAME_DESCRIPTION_LENGTH) {
                errors += '- La description du jeu doit être entre 0 et 150 caractères. \n';
            }
            if (errors) {
                return res.status(StatusCodes.BAD_REQUEST).json({ valid: false, errors: errors.trim() });
            }
            return res.status(StatusCodes.OK).json({ valid: true });
        });
    }
}
