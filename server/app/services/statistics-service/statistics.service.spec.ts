import { expect } from 'chai';
import { StatisticsService } from './statistics.service';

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
});