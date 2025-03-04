import { TestBed } from '@angular/core/testing';
import { IdService } from './id.service';

describe('IdService', () => {
    let service: IdService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(IdService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should generate a valid UUID', () => {
        const id = service.generateId();
        expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    });

    it('should generate different UUIDs on subsequent calls', () => {
        const id1 = service.generateId();
        const id2 = service.generateId();

        expect(id1).not.toEqual(id2);
    });
});
