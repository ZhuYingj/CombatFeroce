import { LobbyApiPaths } from '@app/enums/lobby-path';
import { LobbiesService } from '@app/services/lobbies-services/lobbies.service';
import { FormPlayer } from '@common/interfaces/form-player';
import { Game } from '@common/interfaces/game';
import { Request, Response, Router } from 'express';
import { StatusCodes } from 'http-status-codes';
import { Service } from 'typedi';

@Service()
export class LobbyController {
    router: Router;

    constructor(private readonly lobbiesService: LobbiesService) {
        this.configureRouter();
    }

    private configureRouter(): void {
        this.router = Router();

        this.router.get(LobbyApiPaths.GetLobbies, async (req: Request, res: Response) => {
            try {
                const lobbiesList = await this.lobbiesService.getAllLobbies();
                res.status(StatusCodes.OK).json(lobbiesList);
            } catch (error) {
                res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: 'Error fetching lobbies', error });
            }
        });

        this.router.get(LobbyApiPaths.GetLobbyByCode, async (req: Request, res: Response) => {
            try {
                const lobby = await this.lobbiesService.getLobbyByCode(req.params.code);
                if (lobby) {
                    this.lobbiesService.lobbyValidation(lobby);
                    return res.status(StatusCodes.OK).json(lobby);
                }
                return res.status(StatusCodes.NOT_FOUND).json({ message: 'Salle non trouvée' });
            } catch (error) {
                return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: error.message });
            }
        });

        this.router.get(LobbyApiPaths.GetLobbyAccessibility, async (req: Request, res: Response) => {
            try {
                const lobby = await this.lobbiesService.getLobbyByCode(req.params.code);
                if (lobby) {
                    return res.status(StatusCodes.OK).json(lobby.isLocked);
                }
                return res.status(StatusCodes.NOT_FOUND).json({ message: 'Salle non trouvée' });
            } catch (error) {
                return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: error.message });
            }
        });

        this.router.post(LobbyApiPaths.CreateLobby, async (req: Request, res: Response) => {
            try {
                const players: FormPlayer = req.body.playerList;
                const game: Game = req.body.selectedGame;
                const addedLobby = await this.lobbiesService.createLobby(players, game);
                return res.status(StatusCodes.CREATED).json(addedLobby);
            } catch (error) {
                return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ success: false, error: error.message });
            }
        });

        this.router.delete(LobbyApiPaths.DeleteLobby, async (req: Request, res: Response) => {
            try {
                const deleted = await this.lobbiesService.deleteLobby(req.params.code);
                if (deleted) {
                    return res.status(StatusCodes.OK).json(deleted);
                }
                return res.status(StatusCodes.NOT_FOUND).json({ success: false, message: 'Salle non trouvée' });
            } catch (error) {
                return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ success: false, error: error.message });
            }
        });

        this.router.patch(LobbyApiPaths.JoinLobby, async (req: Request, res: Response) => {
            try {
                const lobbyCode = req.params.code;
                const newPlayer = req.body;
                const lobby = await this.lobbiesService.getLobbyByCode(lobbyCode);
                if (!lobby) {
                    return res.status(StatusCodes.NOT_FOUND).json({ message: 'Salle non trouvée' });
                }
                this.lobbiesService.lobbyValidation(lobby);
                const isSucessful = await this.lobbiesService.updateLobbyPlayers(lobby, newPlayer);
                const message = 'Salle non trouvée';
                return this.handleLobbyResult(lobbyCode, isSucessful, res,  message);
            } catch (error) {
                return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: error.message });
            }
        });

        this.router.patch(LobbyApiPaths.KickPlayer, async (req: Request, res: Response) => {
            try {
                const lobbyCode = req.params.code;
                const playerToKick = req.body;
                const lobby = await this.lobbiesService.getLobbyByCode(lobbyCode);
                if (!lobby) {
                    return res.status(StatusCodes.NOT_FOUND).json({ message: 'Salle non trouvée' });
                }
                const isSucessful = await this.lobbiesService.kickPlayerFromLobby(lobby, playerToKick);
                const message = 'Peut pas exclure le joueur'
                return this.handleLobbyResult(lobbyCode, isSucessful, res, message);
            } catch (error) {
                return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: error.message });
            }
        });

        this.router.patch(LobbyApiPaths.LockLobby, async (req: Request, res: Response) => {
            try {
                const lobbyCode = req.params.code;
                const newAccesibility = req.body;
                const isSucessful = await this.lobbiesService.updateLobbyAccesibility(lobbyCode, newAccesibility);
                if (!isSucessful) {
                    res.status(StatusCodes.NOT_FOUND).json({ message: 'Salle non trouvée' });
                } else {
                    res.status(StatusCodes.OK).json({ message: 'L/accesibilité à la salle changé !' });
                }
            } catch (error) {
                res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ success: false, error: error.message });
            }
        });

        this.router.patch(LobbyApiPaths.AddVirtualPlayer, async (req: Request, res: Response) => {
            try {
                const lobbyCode = req.body.lobbyCode;
                const usedAvatars = req.body.usedAvatars;
                const lobby = await this.lobbiesService.getLobbyByCode(lobbyCode);
                const isSucessful = await this.lobbiesService.addVirtualPlayer(lobby,usedAvatars);
                const updatedLobby = await this.lobbiesService.getLobbyByCode(lobbyCode);
                if (!isSucessful) {
                    res.status(StatusCodes.NOT_FOUND).json({ message: 'Salle non trouvée' });
                } else {
                    res.status(StatusCodes.OK).json(updatedLobby);
                }
            } catch (error) {
                res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ success: false, error: error.message });
            }
        });

        this.router.patch(LobbyApiPaths.ChangeAiType, async (req: Request, res: Response) => {
            try {
                const lobbyCode = req.body.lobbyCode;
                const aiPlayer = req.body.player;
                const newType = req.body.type;
                const lobby = await this.lobbiesService.getLobbyByCode(lobbyCode);
                const updatedAi = await this.lobbiesService.changeAiType(lobby, aiPlayer, newType);
                res.status(StatusCodes.OK).json(updatedAi);
            } catch (error) {
                res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ success: false, error: error.message });
            }
        });
    }
    private async handleLobbyResult(lobbyCode: string, isSucessful:boolean,  res: Response, message: string) {
        const updatedLobby = await this.lobbiesService.getLobbyByCode(lobbyCode);
        if (isSucessful) {
            return res.status(StatusCodes.OK).json(updatedLobby);
        }
        return res.status(StatusCodes.CONFLICT).json({ message: message });
    }
}
