import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewOnlyTileComponent } from './view-only-tile.component';

describe('ViewOnlyTileComponent', () => {
  let component: ViewOnlyTileComponent;
  let fixture: ComponentFixture<ViewOnlyTileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewOnlyTileComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ViewOnlyTileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
