import { expect } from 'chai';
import { StatisticsService } from './statistics.service';
import { Tile } from '@common/interfaces/tile';
import { FormPlayer } from '@common/interfaces/form-player';

describe('StatisticsService', () => {
    let service: StatisticsService;

    beforeEach(() => {
        service = new StatisticsService();
    });

    it('should initialize stats correctly', () => {
        expect(service.stats).to.deep.equal({
            gameDuration: '',
            totalTurns: 0,
            globalPercentageTilesVisited: 0,
            percentageDoorUsed: 0,
            numberOfPlayersWithFlag: 0,
            doorToggleCounter: 0,
        });
    });

    it('should start the timer and increment gameDuration', (done) => {
        service.startTimer();
        setTimeout(() => {
            service.stopTimer();
            expect(service.stats.gameDuration).to.not.equal('');
            expect(service['gameDuration']).to.be.greaterThan(0);
            done();
        }, 1100);
    });

    it('should not start the timer if it is already running', () => {
        service.startTimer();
        const initialTimerId = service['timerId'];
        service.startTimer();
        expect(service['timerId']).to.equal(initialTimerId);
        service.stopTimer();
    });

    it('should stop the timer and format game duration', () => {
        service.startTimer();
        setTimeout(() => {
            service.stopTimer();
            expect(service.stats.gameDuration).to.match(/^\d+:\d{2}$/);
        }, 1000);
    });

    it('should increment totalTurns', () => {
        service.incrementTurns();
        expect(service.stats.totalTurns).to.equal(1);
        service.incrementTurns();
        expect(service.stats.totalTurns).to.equal(2);
    });

    it('should reset stats correctly', () => {
        service.incrementTurns();
        service.startTimer();
        setTimeout(() => {
            service.stopTimer();
            service.resetStats();
            expect(service.stats).to.deep.equal({
                gameDuration: '',
                totalTurns: 0,
                globalPercentageTilesVisited: 0,
                percentageDoorUsed: 0,
                numberOfPlayersWithFlag: 0,
                doorToggleCounter: 0,
            });
            expect(service['gameDuration']).to.equal(0);
        }, 1000);
    });

    it('should format game duration correctly', () => {
        expect(service.formatGameDuration(0)).to.equal('0:00');
        expect(service.formatGameDuration(59)).to.equal('0:59');
        expect(service.formatGameDuration(60)).to.equal('1:00');
        expect(service.formatGameDuration(123)).to.equal('2:03');
    });

    it('should update tiles visited percentage correctly', () => {
        const players: FormPlayer[] = [
            { name: 'Player1', stats: { tilesVisitedCount: 5 } } as FormPlayer,
            { name: 'Player2', stats: { tilesVisitedCount: 10 } } as FormPlayer,
        ];
        service.updatePlayersList(players);

        service.updateTilesVisitedPercentage(20);

        expect(service.stats.globalPercentageTilesVisited).to.equal(5); // 1/20 * 100
        expect(players[0].stats.percentageTilesVisited).to.equal(25); // 5/20 * 100
    });

    it('should update door usage percentage correctly', () => {
        const doorCount = 10;
        const tile = { doorUsed: false } as Tile;

        service.updatePercentageDoorsUsed(doorCount, tile);

        expect(service.stats.percentageDoorUsed).to.equal(10);
    });

    it('should initialize stats correctly', () => {
        expect(service.stats).to.deep.equal({
            gameDuration: '',
            totalTurns: 0,
            globalPercentageTilesVisited: 0,
            percentageDoorUsed: 0,
            numberOfPlayersWithFlag: 0,
            doorToggleCounter: 0,
        });
    });

    it('should handle tilesVisitedCount being 0 in updateTilesVisitedPercentage', () => {
        const players: FormPlayer[] = [
            { name: 'Player1', stats: { tilesVisitedCount: 0 } } as FormPlayer,
        ];
        service.updatePlayersList(players);

        service.updateTilesVisitedPercentage(10);

        expect(players[0].stats.percentageTilesVisited).to.equal(0); 
    });

    it('should update players list when player already exists', () => {
        const players: FormPlayer[] = [
            { name: 'Player1', stats: { tilesVisitedCount: 5 } } as FormPlayer,
        ];
        service.updatePlayersList(players);

        const updatedPlayer: FormPlayer = {
            name: 'Player1',
            stats: { tilesVisitedCount: 10 },
        } as FormPlayer;

        service.updatePlayersList([updatedPlayer]);

        expect(service.playersList.length).to.equal(1); 
        expect(service.playersList[0].stats.tilesVisitedCount).to.equal(10); 
    });

    it('should add a new player to the players list if not already present', () => {
        const players: FormPlayer[] = [
            { name: 'Player1', stats: { tilesVisitedCount: 5 } } as FormPlayer,
        ];
        service.updatePlayersList(players);

        const newPlayer: FormPlayer = {
            name: 'Player2',
            stats: { tilesVisitedCount: 3 },
        } as FormPlayer;

        service.updatePlayersList([newPlayer]);

        expect(service.playersList.length).to.equal(2); // Ensure the new player is added
        expect(service.playersList[1].name).to.equal('Player2');
        expect(service.playersList[1].stats.tilesVisitedCount).to.equal(3);
    });

    it('should handle undefined tilesVisitedCount in updateTilesVisitedPercentage', () => {
        const players: FormPlayer[] = [
            { name: 'Player1', stats: { tilesVisitedCount: undefined } } as FormPlayer,
        ];
        service.updatePlayersList(players);

        service.updateTilesVisitedPercentage(10);

        expect(players[0].stats.tilesVisitedCount).to.equal(undefined); // Ensure tilesVisitedCount remains undefined
        expect(players[0].stats.percentageTilesVisited).to.equal(0); // Ensure fallback to 0
    });

    it('should handle undefined stats properties in updatePlayerStats', () => {
        const players: FormPlayer[] = [
            {
                name: 'Player1',
                stats: {
                    battleCount: undefined,
                    evadeCount: undefined,
                    battlesWon: undefined,
                    defeatCount: undefined,
                    totalHealthLost: undefined,
                    totalDamageDealt: undefined,
                    totalItemsPicked: undefined,
                    percentageTilesVisited: undefined,
                },
            } as FormPlayer,
        ];
        service.updatePlayersList(players);

        service.updatePlayerStats();

        expect(service.playersStats).to.deep.equal([
            {
                name: 'Player1',
                battleCount: 0,
                evadeCount: 0,
                victoryCount: 0, 
                defeatCount: 0, 
                totalHealthLost: 0, 
                totalDamageDealt: 0, 
                totalItemsPicked: 0,
                percentageTilesVisited: 0, 
            },
        ]);
    });

    it('should correctly update player stats when all properties are defined', () => {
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
        service.updatePlayersList(players);

        service.updatePlayerStats();

        expect(service.playersStats).to.deep.equal([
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
});