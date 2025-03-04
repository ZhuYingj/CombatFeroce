import { TestBed } from '@angular/core/testing';
import { InGameService } from './in-game.service';
import { FormPlayer } from '@app/interfaces/form-player';
import { ADDED_STAT_VALUE, DEFAULT_VALUE } from '@app/constants/form-player-constants';
import { DiceValue } from '@app/enums/form-player-enum';

describe('InGameService', () => {
    let service: InGameService;
    let formPlayer: FormPlayer;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(InGameService);

        formPlayer = {
            name: 'test',
            imageAvatarUrl: './assets/avatar1.jpg',
            stats: {
                health: DEFAULT_VALUE + ADDED_STAT_VALUE,
                speed: DEFAULT_VALUE,
                attack: DEFAULT_VALUE,
                defense: DEFAULT_VALUE,
            },
            dice4Value: DiceValue.ATTACK,
            dice6Value: DiceValue.DEFENSE,
        };
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should add player to player list if player is not null', () => {
        service.addPlayerToGame(formPlayer);
        expect(service.players.length).toBeGreaterThan(0);
    });

    it('should not add player to player list if null is passed', () => {
        service.addPlayerToGame(null);
        expect(service.players.length).toBe(0);
    });
});
