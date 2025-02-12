import { TestBed } from '@angular/core/testing';

import { DragDropService } from './drag-drop.service';
import { GameService } from './game-services/game.service';
import { MapEditService } from './map-edit.service';
import SpyObj = jasmine.SpyObj;
describe('DragDropService', () => {
  let service: DragDropService;
  let mapEditServiceSpy: SpyObj<MapEditService>;
  let gameServiceSpy: SpyObj<GameService>;
  beforeEach(() => {
    mapEditServiceSpy = jasmine.createSpyObj('MapEditService', ['']);
    gameServiceSpy = jasmine.createSpyObj('GameService', ['']);
    TestBed.configureTestingModule({});
    TestBed.overrideProvider(MapEditService, {useValue: mapEditServiceSpy});
    TestBed.overrideProvider(GameService, {useValue: gameServiceSpy});
    service = TestBed.inject(DragDropService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should ', ()=>{

  });

});
