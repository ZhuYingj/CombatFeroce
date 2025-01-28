import { ComponentFixture, TestBed } from '@angular/core/testing';

<<<<<<<< HEAD:client/src/app/components/map-edit/map-edit.component.spec.ts
import { MapEditComponent } from './map-edit.component';

describe('MapEditComponent', () => {
  let component: MapEditComponent;
  let fixture: ComponentFixture<MapEditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MapEditComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MapEditComponent);
========
import { GameLobbyPageComponent } from './game-lobby-page.component';

describe('GameLobbyPageComponent', () => {
  let component: GameLobbyPageComponent;
  let fixture: ComponentFixture<GameLobbyPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GameLobbyPageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GameLobbyPageComponent);
>>>>>>>> feature/vue-creation-jeu:client/src/app/pages/game-lobby-page/game-lobby-page.component.spec.ts
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
