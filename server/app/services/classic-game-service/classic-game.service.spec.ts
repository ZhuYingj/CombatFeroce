import { expect } from 'chai';
import { describe, it } from 'mocha';
import { ClassicGameService } from './classic-game.service';
import { TURN_TIME, PREP_TIME, BATTLE_TIME } from '@common/constants/constants';
import { Lobby } from '@common/interfaces/lobby';
import { MOCK_LOBBY, MOCK_LOBBY_2 } from '@common/constants/mock-constants';
import { FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2 } from '@common/constants/form-player-constants';



describe('ClassicGameService', () => {
    let service: ClassicGameService;
    const LOBBY_CODE = '0000';
    let testLobbies: Lobby[];
    

    beforeEach(() => {
        service = new ClassicGameService();
        testLobbies = [{...MOCK_LOBBY}, {...MOCK_LOBBY_2}];
        testLobbies[0].players = [FORM_PLAYER_MOCK, FORM_PLAYER_MOCK_2]
    });

    describe('initializeLobbyTurns', () => {
        it('should initialize countdown with correct timeLeft', () => {
            service.initializeLobbyTurns(LOBBY_CODE);
            expect(service.countdowns[LOBBY_CODE]).to.exist;
            expect(service.countdowns[LOBBY_CODE].timeLeft).to.equal(TURN_TIME + PREP_TIME);
        });
    });

    describe('resetCountdown', () => {
        it('should reset timeLeft and increment currentPlayerIndex correctly', () => {
            const lobbyCode = LOBBY_CODE;    
            service.gameLobbies[lobbyCode] = {
                currentPlayerIndex: 0,
                lobby: testLobbies[0],
            };
            service.countdowns[lobbyCode] = {
                timeout: undefined,
                timeLeft: 0
            };
            const nextIndex = service.resetCountdown(lobbyCode);

            expect(service.countdowns[lobbyCode].timeLeft).to.equal(TURN_TIME + PREP_TIME);
            expect(nextIndex).to.equal(1);
            expect(service.gameLobbies[lobbyCode].currentPlayerIndex).to.equal(1);
        });

        it('should loop currentPlayerIndex to 0 if at end of list', () => {
            const lobbyCode = LOBBY_CODE;    
            service.gameLobbies[lobbyCode] = {
                currentPlayerIndex: 1,
                lobby: testLobbies[0],
            };
            service.countdowns[lobbyCode] = {
                timeout: undefined,
                timeLeft: 0
            };
            const nextIndex = service.resetCountdown(lobbyCode);

            expect(service.countdowns[lobbyCode].timeLeft).to.equal(TURN_TIME + PREP_TIME);
            expect(nextIndex).to.equal(0);
            expect(service.gameLobbies[lobbyCode].currentPlayerIndex).to.equal(0);
        });
    });

    describe('startBattle', () => {
        const lobbyCode = LOBBY_CODE;
        
        it('should set battle time and return players in correct order', () => {
            const initialPlayer = FORM_PLAYER_MOCK
            initialPlayer.stats.speed = 1;
            const targetPlayer = FORM_PLAYER_MOCK_2
            targetPlayer.stats.speed = 2;
            const result = service.startBattle(lobbyCode, initialPlayer, targetPlayer);

            expect(service.battles[lobbyCode].timeLeft).to.equal(BATTLE_TIME);
            expect(service.battleTimeouts[lobbyCode]).to.have.property('timeout');
            expect(result[0]).to.equal(targetPlayer);
            expect(result[1]).to.equal(initialPlayer);
        });
    });
});