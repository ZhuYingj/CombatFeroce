import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChooseItemDialogComponent } from './choose-item-dialog.component';

describe('ChooseItemDialogComponent', () => {
  let component: ChooseItemDialogComponent;
  let fixture: ComponentFixture<ChooseItemDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChooseItemDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChooseItemDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
