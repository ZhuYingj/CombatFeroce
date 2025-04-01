import { FormPlayer } from './form-player';
import { GlobalStats } from './global-stats';
import { PlayerStats } from './players-stats';

export interface LobbyStats {
    globalStats: GlobalStats;
    playersStats: PlayerStats[];
    timer: NodeJS.Timeout | null;
    gameDuration: number;
    totalTilesVisited: number;
    playersList: FormPlayer[];
}