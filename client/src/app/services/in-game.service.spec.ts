import { TestBed } from '@angular/core/testing';

import { InGameService } from './in-game.service';
import { FormPlayer, DEFAULT_VALUE, ADDED_STAT_VALUE, DiceValue} from '@app/interfaces/form-player';

describe('InGameService', () => {
    let service: InGameService;
    let formPlayer : FormPlayer;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(InGameService);

        formPlayer = {
            name: "test",
            imageAvatarUrl: "./assets/avatar1.jpg",
            stats: {
                vie: DEFAULT_VALUE + ADDED_STAT_VALUE,
                rapidite: DEFAULT_VALUE,
                attaque: DEFAULT_VALUE,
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
