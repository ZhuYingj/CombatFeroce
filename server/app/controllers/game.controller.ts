import { GamesService } from '@app/services/games.service';
import { Request, Response, Router } from 'express';
// import { StatusCodes } from 'http-status-codes';
import { Service } from 'typedi';
import { Game } from '../../../client/src/app/interfaces/game';

@Service()
export class GameController {
  router: Router;

  constructor(private readonly gamesService: GamesService) {
    this.configureRouter();
  }

  private configureRouter(): void {
    this.router = Router();

    /**
     * @swagger
     *
     * definitions:
     *   Message:
     *     type: object
     *     properties:
     *       title:
     *         type: string
     *       body:
     *         type: string
     */

    /**
     * @swagger
     * tags:
     *   - name: Time
     *     description: Time endpoints
     */

    /**
     * @swagger
     *
     * /api/date:
     *   get:
     *     description: Return current time
     *     tags:
     *       - Time
     *     produces:
     *       - application/json
     *     responses:
     *       200:
     *         schema:
     *           $ref: '#/definitions/Message'
     *         description : l'heure du serveur au moment de l'exécution de la requête
     *       500:
     *         schema:
     *           $ref: '#/definitions/Message'
     *         description : erreur de traitement
     */

    this.router.get('/', async (req: Request, res: Response) => {
      try {
        const role = req.query.role;
        if (role === 'admin') {
          const gameList = await this.gamesService!.getAllGames();
          res.status(200).json(gameList);
        }
        else {
          const publicGames = await this.gamesService!.getAllPublicGames();
          res.status(200).json(publicGames);
        }
      } catch (error) {
        res.status(500).json({ message: 'Error fetching games', error });
      }
    });

    this.router.post('/validateMap', async (req: Request, res: Response) => {
      try {
        const game: Game = req.body;
        console.log(" Received Game Data:", JSON.stringify(game, null, 2));
        if (!game || !game.map || !game.map.tiles) {
          return res.status(400).json({ valid: false, message: "Invalid game data: Missing map or tiles" });
        }

        const isValid = await this.gamesService.isValidMap(game);

        return res.json({ valid: isValid, message: isValid ? "Map is valid" : "Map is invalid" });
      } catch (error) {
        console.error("Error validating map:", error);
        return res.status(500).json({ valid: false, message: "Internal server error", error: error.message });
      }
    });

    this.router.get('/:id', async (req: Request, res: Response) => {
      try {
        console.log("in get route by id");
        const game = await this.gamesService.getGamebyId(req.params.id);
        if (game) {
          return res.status(200).json(game);
        } else {
          return res.status(404).json({ success: false, message: 'Game not found' });
        }
      } catch (error) {
        console.error('Error fetching game:', error);
        return res.status(500).json({ success: false, error: error.message });
      }
    });

    this.router.get('/validity/:id', async (req: Request, res: Response) => {
      try {
        const gameId = req.params.id;
        const isAdmin = req.headers['x-is-admin'] === 'true';
        const isGameValid = await this.gamesService!.getGameValidity(gameId, isAdmin);
        res.json(isGameValid);
      } catch (error) {
        res.status(500).json({ message: 'Error checking game validity', error });
      }
    });

    this.router.post('/', async (req: Request, res: Response) => {
      try {
        const game: Game = req.body;
        const isValid = await this.gamesService.isValidMap(game);
        if (!isValid || !isValid.valid) {
          return res.status(400).json({ success: false, message: "La carte de jeu ne respecte pas les regles." });
        } else if (await this.gamesService.getGamebyId(game.id)) {
          const updatedGame = await this.gamesService.updateGame(game);
          return res.status(200).json(updatedGame);
        } else {
          const addedGame = await this.gamesService.addGame(req.body);
          return res.status(201).json(addedGame);
        }
      } catch (error) {
        console.error('Error adding game:', error);
        return res.status(500).json({ success: false, error: error.message });
      }
    });

    this.router.patch('/:id', async (req: Request, res: Response) => {
      try {
        const gameId = req.params.id;
        const newVisibility = req.body;
        const isSucessful = await this.gamesService.updateGameVisibilityById(gameId, newVisibility);
        if (!isSucessful) {
          res.status(404).json({ message: 'Game not found' });
        }
        else {
          res.status(200).json({ message: 'Game visibility changed successfuly' });
        }
      } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: error.message });
      }
    });


    this.router.delete('/:id', async (req: Request, res: Response) => {
      try {
        console.log("in delete route")
        const deleted = await this.gamesService.deleteGame(req.params.id);
        console.log(deleted);
        if (deleted) {
          // return res.status(200).json({ success: true, message: 'Game deleted successfully' });
          return res.status(200).json(deleted);
        } else {
          return res.status(404).json({ success: false, message: 'Game not found' });
        }
      } catch (error) {
        console.error('Error deleting game:', error);
        return res.status(500).json({ success: false, error: error.message });
      }
    });
    this.router.delete('/:id', async (req: Request, res: Response) => {
      try {
        console.log("in delete route")
        const deleted = await this.gamesService.deleteGame(req.params.id);
        console.log(deleted);
        if (deleted) {
          // return res.status(200).json({ success: true, message: 'Game deleted successfully' });
          return res.status(200).json(deleted);
        } else {
          return res.status(404).json({ success: false, message: 'Game not found' });
        }
      } catch (error) {
        console.error('Error deleting game:', error);
        return res.status(500).json({ success: false, error: error.message });
      }
    });


    // this.router.get('/name/:name', async (req: Request, res: Response) => {
    //   try {
    //     console.log("in get route by name");
    //     const game = await this.gamesService.getGamebyName(req.params.name);
    //     if (game) {
    //       return res.status(200).json(game);
    //     } else {
    //       return res.status(404).json({ success: false, message: 'Game not found' });
    //     }
    //   } catch (error) {
    //     console.error('Error fetching game:', error);
    //     return res.status(500).json({ success: false, error: error.message });
    //   }
    // });

    // this.router.delete('/name/:name', async (req: Request, res: Response) => {
    //   try {
    //     console.log("in delete route by name")
    //     console.log(req.params.name);
    //     const deleted = await this.gamesService.deleteGameByName(req.params.name);
    //     console.log(deleted);
    //     if (deleted) {
    //       return res.status(200).json({ success: true, message: 'Game deleted successfully' });
    //     } else {
    //       return res.status(404).json({ success: false, message: 'Game not found' });
    //     }
    //   } catch (error) {
    //     console.error('Error deleting game:', error);
    //     return res.status(500).json({ success: false, error: error.message });
    //   }
    // });
  }
}
