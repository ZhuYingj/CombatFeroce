import { TestBed } from '@angular/core/testing';

import { MapObjectManagerService } from './map-object-manager.service';
import { NB_ITEMS_LARGE_MAP, NB_ITEMS_MEDIUM_MAP, NB_ITEMS_SMALL_MAP } from '@app/constants/map-edit-constants';

import { MapSize } from '@common/enums/map-size';

const NB_ITEMS_RANDOM_MAP = 0;
const RANDOM_MAP_SIZE = 0;
const MAX_RANDOM_OBJECTS = 10;
const MAX_START_POINTS = 5;
const PLACED_START_POINTS = 2;
const PLACED_RANDOM_OBJECTS = 3;
describe('MapObjectManagerService', () => {
    let service: MapObjectManagerService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [MapObjectManagerService],
        });
        service = TestBed.inject(MapObjectManagerService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should update maxStartPoints', () => {
        service.setMaxStartPoints(MAX_START_POINTS);
        expect(service.maxStartPoints).toBe(MAX_START_POINTS);
    });

    it('should return correct remaining start points', () => {
        service.setMaxStartPoints(MAX_START_POINTS);
        service.placedStartPoints = 3;
        expect(service.getRemainingStartPoints()).toBe(PLACED_START_POINTS);
    });

    it('should update maxRandomObjects', () => {
        service.setMaxRandomObjects(MAX_RANDOM_OBJECTS);
        expect(service.maxRandomObjects).toBe(MAX_RANDOM_OBJECTS);
    });

    it('should return correct remaining random objects', () => {
        service.setMaxRandomObjects(MAX_RANDOM_OBJECTS);
        service.placedRandomObjects = 7;
        expect(service.getRemainingRandomObjects()).toBe(PLACED_RANDOM_OBJECTS);
    });

    it('should calculate number of random items correctly', () => {
        expect(service.calculateNumberOfRandomItems(MapSize.Small)).toBe(NB_ITEMS_SMALL_MAP);
        expect(service.calculateNumberOfRandomItems(MapSize.Medium)).toBe(NB_ITEMS_MEDIUM_MAP);
        expect(service.calculateNumberOfRandomItems(MapSize.Large)).toBe(NB_ITEMS_LARGE_MAP);
        expect(service.calculateNumberOfRandomItems(RANDOM_MAP_SIZE)).toBe(NB_ITEMS_RANDOM_MAP);
    });
});
