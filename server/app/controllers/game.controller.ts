import { GamesService } from '@app/services/games.service';
import { Request, Response, Router } from 'express';
//import { StatusCodes } from 'http-status-codes';
import { Service } from 'typedi';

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
        this.router.get('/', async (req:Request, res:Response) => {
            try {
                const gameList = await this.gamesService!.getAllGames()
                console.log(gameList);
                res.json(gameList);
            } catch (error) {
                console.log(error);
                res.status(500).json({ message: 'Error fetching games', error });
            }
        });
    }
}
