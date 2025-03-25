import { GameValidityService } from '@app/services/game-validity-services/game-validity.service';
import { GamesService } from '@app/services/games-services/games.service';
import { Game } from '@common/interfaces/game';
import { Request, Response, Router } from 'express';
import { StatusCodes } from 'http-status-codes';
import { Service } from 'typedi';

@Service()
export class GameController {
    router: Router;

    constructor(
        private readonly gamesService: GamesService,
        private readonly gameValidityService: GameValidityService,
    ) {
        this.configureRouter();
    }

    private configureRouter(): void {
        this.router = Router();

        this.router.get('/', async (req: Request, res: Response) => {
            try {
                const role = req.query.role;
                if (role === 'admin') {
                    const gameList = await this.gamesService.getAllGames();
                    res.status(StatusCodes.OK).json(gameList);
                } else {
                    const publicGames = await this.gamesService.getAllPublicGames();
                    res.status(StatusCodes.OK).json(publicGames);
                }
            } catch (error) {
                res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: 'Erreur lors de la récupération des jeux', error });
            }
        });

        this.router.get('/:id', async (req: Request, res: Response) => {
            try {
                const game = await this.gamesService.getGamebyId(req.params.id);
                if (game) {
                    return res.status(StatusCodes.OK).json(game);
                } else {
                    return res.status(StatusCodes.NOT_FOUND).json({ success: false, message: 'Jeu non trouvé' });
                }
            } catch (error) {
                return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ success: false, error: error.message });
            }
        });

        this.router.get('/validity/:id', async (req: Request, res: Response) => {
            try {
                const gameId = req.params.id;
                const isAdmin = req.headers['xIsAdmin'] === 'true';
                const isGameValid = await this.gamesService.getGameValidity(gameId, isAdmin);
                res.json(isGameValid);
            } catch (error) {
                res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: 'Erreur dans la validation du jeu', error });
            }
        });

        this.router.post('/', async (req: Request, res: Response) => {
            try {
                const game: Game = req.body;
                if (await this.gamesService.getGamebyId(game.id)) {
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
                    res.status(StatusCodes.NOT_FOUND).json({ message: 'Jeu non trouvé' });
                } else {
                    res.status(StatusCodes.OK).json({ message: 'La visibilité du jeu a été changée correctement !' });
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
                    return res.status(StatusCodes.NOT_FOUND).json({ success: false, message: 'Jeu non trouvé' });
                }
            } catch (error) {
                return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ success: false, error: error.message });
            }
        });

        this.router.post('/validateGame', async (req: Request, res: Response) => {
            const game = req.body;
            const errorMessages = await this.gameValidityService.validateGame(game);
            if (errorMessages.length > 0) {
                return res.status(StatusCodes.ACCEPTED).json({ valid: false, errorMessages });
            } else {
                return res.status(StatusCodes.OK).json({ valid: true });
            }
        });
    }
}
