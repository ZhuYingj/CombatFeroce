import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GameCharacterPageComponent } from './game-character-page.component';

describe('GameCharacterPageComponent', () => {
  let component: GameCharacterPageComponent;
  let fixture: ComponentFixture<GameCharacterPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GameCharacterPageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GameCharacterPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
