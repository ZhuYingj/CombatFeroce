import { expect } from 'chai';
import { StatisticsService } from './statistics.service';
import { FormPlayer } from '@common/interfaces/form-player';
import { Tile } from '@common/interfaces/tile';

describe('StatisticsService', () => {
    let service: StatisticsService;
    let players: FormPlayer[];

    beforeEach(() => {
        service = new StatisticsService();
        players = [
            { name: 'Player1', stats: { tilesVisitedCount: 5 } } as FormPlayer,
            { name: 'Player2', stats: { tilesVisitedCount: 10 } } as FormPlayer,
        ];
    });

    afterEach(() => {
        players = [];
    });

    it('should initialize lobby stats correctly', () => {
        const lobbyCode = 'lobby1';
        service.initializeLobbyStats(lobbyCode);

        const lobbyStats = service.lobbiesStats.get(lobbyCode);
        expect(lobbyStats).to.deep.equal({
            globalStats: {
                gameDuration: '',
                totalTurns: 0,
                globalPercentageTilesVisited: 0,
                percentageDoorUsed: 0,
                numberOfPlayersWithFlag: 0,
                doorToggleCounter: 0,
            },
            playersStats: [],
            timer: null,
            gameDuration: 0,
            totalTilesVisited: 0,
            playersList: [],
        });
    });

    it('should start and stop the timer for a lobby', (done) => {
        const lobbyCode = 'lobby1';
        service.initializeLobbyStats(lobbyCode);

        service.startTimer(lobbyCode);
        setTimeout(() => {
            service.stopTimer(lobbyCode);

            const lobbyStats = service.lobbiesStats.get(lobbyCode);
            expect(lobbyStats?.gameDuration).to.be.greaterThan(0);
            expect(lobbyStats?.globalStats.gameDuration).to.match(/^\d+:\d{2}$/);
            done();
        }, 1100);
    });

    it('should not start the timer if it is already running', () => {
        const lobbyCode = 'lobby1';
        service.initializeLobbyStats(lobbyCode);

        service.startTimer(lobbyCode);
        const initialTimer = service.lobbiesStats.get(lobbyCode)?.timer;

        service.startTimer(lobbyCode);
        const currentTimer = service.lobbiesStats.get(lobbyCode)?.timer;

        expect(currentTimer).to.equal(initialTimer);
        service.stopTimer(lobbyCode);
    });

    it('should increment totalTurns for a lobby', () => {
        const lobbyCode = 'lobby1';
        service.initializeLobbyStats(lobbyCode);

        service.incrementTurns(lobbyCode);
        expect(service.lobbiesStats.get(lobbyCode)?.globalStats.totalTurns).to.equal(1);

        service.incrementTurns(lobbyCode);
        expect(service.lobbiesStats.get(lobbyCode)?.globalStats.totalTurns).to.equal(2);
    });

    it('should update tiles visited percentage correctly', () => {
        const lobbyCode = 'lobby1';
        service.initializeLobbyStats(lobbyCode);

        service.updatePlayersList(lobbyCode, players);

        service.updateTilesVisitedPercentage(lobbyCode, 20);

        const lobbyStats = service.lobbiesStats.get(lobbyCode);
        expect(lobbyStats?.globalStats.globalPercentageTilesVisited).to.equal(5);
        expect(players[0].stats.percentageTilesVisited).to.equal(25);
        expect(players[1].stats.percentageTilesVisited).to.equal(50);
    });

    it('should update door usage percentage correctly', () => {
        const lobbyCode = 'lobby1';
        service.initializeLobbyStats(lobbyCode);

        const doorCount = 10;
        const tile = { doorUsed: false } as Tile;

        service.updatePercentageDoorsUsed(lobbyCode, doorCount, tile);

        const lobbyStats = service.lobbiesStats.get(lobbyCode);
        expect(lobbyStats?.globalStats.percentageDoorUsed).to.equal(10);
    });

    it('should update players list when player already exists', () => {
        const lobbyCode = 'lobby1';
        service.initializeLobbyStats(lobbyCode);

        const players: FormPlayer[] = [
            { name: 'Player1', stats: { tilesVisitedCount: 5 } } as FormPlayer,
        ];
        service.updatePlayersList(lobbyCode, players);

        const updatedPlayer: FormPlayer = {
            name: 'Player1',
            stats: { tilesVisitedCount: 10 },
        } as FormPlayer;

        service.updatePlayersList(lobbyCode, [updatedPlayer]);

        const lobbyStats = service.lobbiesStats.get(lobbyCode);
        expect(lobbyStats?.playersList.length).to.equal(1);
        expect(lobbyStats?.playersList[0].stats.tilesVisitedCount).to.equal(10);
    });

    it('should add a new player to the players list if not already present', () => {
        const lobbyCode = 'lobby1';
        service.initializeLobbyStats(lobbyCode);

        const players: FormPlayer[] = [
            { name: 'Player1', stats: { tilesVisitedCount: 5 } } as FormPlayer,
        ];
        service.updatePlayersList(lobbyCode, players);

        const newPlayer: FormPlayer = {
            name: 'Player2',
            stats: { tilesVisitedCount: 3 },
        } as FormPlayer;

        service.updatePlayersList(lobbyCode, [newPlayer]);

        const lobbyStats = service.lobbiesStats.get(lobbyCode);
        expect(lobbyStats?.playersList.length).to.equal(2);
        expect(lobbyStats?.playersList[1].name).to.equal('Player2');
        expect(lobbyStats?.playersList[1].stats.tilesVisitedCount).to.equal(3);
    });

    it('should correctly update player stats when all properties are defined', () => {
        const lobbyCode = 'lobby1';
        service.initializeLobbyStats(lobbyCode);

        const players: FormPlayer[] = [
            {
                name: 'Player1',
                stats: {
                    battleCount: 5,
                    evadeCount: 3,
                    battlesWon: 2,
                    defeatCount: 1,
                    totalHealthLost: 10,
                    totalDamageDealt: 20,
                    totalItemsPicked: 4,
                    percentageTilesVisited: 50,
                },
            } as FormPlayer,
        ];
        service.updatePlayersList(lobbyCode, players);

        service.updatePlayerStats(lobbyCode);

        const lobbyStats = service.lobbiesStats.get(lobbyCode);
        expect(lobbyStats?.playersStats).to.deep.equal([
            {
                name: 'Player1',
                battleCount: 5,
                evadeCount: 3,
                victoryCount: 2,
                defeatCount: 1,
                totalHealthLost: 10,
                totalDamageDealt: 20,
                totalItemsPicked: 4,
                percentageTilesVisited: 50,
            },
        ]);
    });

    it('should not stop the timer if the lobby does not exist', () => {
        const lobbyCode = 'nonexistentLobby';
    
        service.stopTimer(lobbyCode);
    
        expect(service.lobbiesStats.has(lobbyCode)).to.be.false;
    });
    
    it('should not stop the timer if the timer is not running', () => {
        const lobbyCode = 'lobby1';
        service.initializeLobbyStats(lobbyCode);
    
        const lobbyStats = service.lobbiesStats.get(lobbyCode);
        expect(lobbyStats?.timer).to.be.null;
    
        service.stopTimer(lobbyCode);
    
        expect(lobbyStats?.timer).to.be.null;
    });
    
    it('should calculate percentageTilesVisited correctly if tilesVisitedCount is greater than 0', () => {
        const lobbyCode = 'lobby1';
        service.initializeLobbyStats(lobbyCode);
    
        const players: FormPlayer[] = [
            { name: 'Player1', stats: { tilesVisitedCount: 5 } } as FormPlayer,
        ];
        service.updatePlayersList(lobbyCode, players);
    
        service.updateTilesVisitedPercentage(lobbyCode, 20);
    
        const lobbyStats = service.lobbiesStats.get(lobbyCode);
        expect(players[0].stats.percentageTilesVisited).to.equal(25); 
        expect(lobbyStats?.globalStats.globalPercentageTilesVisited).to.equal(5);
    });

    it('should use fallback value of 0 for tilesVisitedCount when it is undefined', () => {
        const lobbyCode = 'lobby1';
        service.initializeLobbyStats(lobbyCode);
    
        const players: FormPlayer[] = [
            { name: 'Player1', stats: {} } as FormPlayer,
        ];
        service.updatePlayersList(lobbyCode, players);
    
        service.updateTilesVisitedPercentage(lobbyCode, 20);
    
        const lobbyStats = service.lobbiesStats.get(lobbyCode);
        expect(players[0].stats.tilesVisitedCount).to.equal(undefined);
        expect(players[0].stats.percentageTilesVisited).to.equal(0);
        expect(lobbyStats?.globalStats.globalPercentageTilesVisited).to.equal(5);
    });
    
    it('should use the correct value for tilesVisitedCount when it is defined', () => {
        const lobbyCode = 'lobby1';
        service.initializeLobbyStats(lobbyCode);
    
        const players: FormPlayer[] = [
            { name: 'Player1', stats: { tilesVisitedCount: 5 } } as FormPlayer,
        ];
        service.updatePlayersList(lobbyCode, players);
    
        service.updateTilesVisitedPercentage(lobbyCode, 20);
    
        const lobbyStats = service.lobbiesStats.get(lobbyCode);
        expect(players[0].stats.tilesVisitedCount).to.equal(5);
        expect(players[0].stats.percentageTilesVisited).to.equal(25);
        expect(lobbyStats?.globalStats.globalPercentageTilesVisited).to.equal(5); 
    });

    it('should increment numberOfPlayersWithFlag when the player exists in the lobby', () => {
        const lobbyCode = 'lobby1';
        service.initializeLobbyStats(lobbyCode);

        const players: FormPlayer[] = [
            { name: 'Player1', stats: {} } as FormPlayer,
            { name: 'Player2', stats: {} } as FormPlayer,
        ];
        service.updatePlayersList(lobbyCode, players);

        service.updateNumberOfPlayersWithFlag(lobbyCode, 'Player1');

        const lobbyStats = service.lobbiesStats.get(lobbyCode);
        expect(lobbyStats?.globalStats.numberOfPlayersWithFlag).to.equal(1);
    });

    it('should not increment numberOfPlayersWithFlag when the player does not exist in the lobby', () => {
        const lobbyCode = 'lobby1';
        service.initializeLobbyStats(lobbyCode);

        const players: FormPlayer[] = [
            { name: 'Player1', stats: {} } as FormPlayer,
        ];
        service.updatePlayersList(lobbyCode, players);

        service.updateNumberOfPlayersWithFlag(lobbyCode, 'Player2');

        const lobbyStats = service.lobbiesStats.get(lobbyCode);
        expect(lobbyStats?.globalStats.numberOfPlayersWithFlag).to.equal(0);
    });

    it('should not increment numberOfPlayersWithFlag when the lobby does not exist', () => {
        const lobbyCode = 'nonexistentLobby';

        service.updateNumberOfPlayersWithFlag(lobbyCode, 'Player1');

        expect(service.lobbiesStats.has(lobbyCode)).to.be.false;
    });
});