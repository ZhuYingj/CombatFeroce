import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { MapSize } from '@common/enums/map-size';
import { NB_ITEMS_LARGE_MAP, NB_ITEMS_MEDIUM_MAP, NB_ITEMS_SMALL_MAP } from '@app/constants/map-edit-constants';

@Injectable({
    providedIn: 'root',
})
export class MapObjectManagerService {
    maxStartPoints: number = 0;
    placedStartPoints: number = 0;
    maxRandomObjects: number = 0;
    placedRandomObjects: number = 0;

    placedRandomObjects$ = new BehaviorSubject<number>(0);
    placedStartPoints$ = new BehaviorSubject<number>(0);

    setMaxStartPoints(numberOfStartPoints: number) {
        this.maxStartPoints = numberOfStartPoints;
    }

    getRemainingStartPoints(): number {
        return this.maxStartPoints - this.placedStartPoints;
    }

    setMaxRandomObjects(numberOfRandomObjects: number) {
        this.maxRandomObjects = numberOfRandomObjects;
    }

    getRemainingRandomObjects(): number {
        return this.maxRandomObjects - this.placedRandomObjects;
    }

    calculateNumberOfRandomItems(size: number): number {
        if (size === MapSize.SMALL) {
            return NB_ITEMS_SMALL_MAP;
        } else if (size === MapSize.MEDIUM) {
            return NB_ITEMS_MEDIUM_MAP;
        } else if (size === MapSize.LARGE) {
            return NB_ITEMS_LARGE_MAP;
        }
        return 0;
    }
}
