import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TileInfoDialogComponent } from './tile-info-dialog.component';

describe('TileInfoDialogComponent', () => {
  let component: TileInfoDialogComponent;
  let fixture: ComponentFixture<TileInfoDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TileInfoDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TileInfoDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
