import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PopupDialogComponent } from './popup-dialog.component';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';

describe('PopupDialogComponent', () => {
    let component: PopupDialogComponent;
    let fixture: ComponentFixture<PopupDialogComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PopupDialogComponent],
            providers: [{ provide: MAT_DIALOG_DATA, useValue: { message: 'Test'}},
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(PopupDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
