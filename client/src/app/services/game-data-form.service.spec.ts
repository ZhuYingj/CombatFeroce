import { TestBed } from '@angular/core/testing';

import { GameDataFormService } from './game-data-form.service';

describe('GameDataFormService', () => {
    let service: GameDataFormService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(GameDataFormService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });
});
