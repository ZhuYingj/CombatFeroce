import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChooseItemDialogComponent } from './choose-item-dialog.component';
import SpyObj = jasmine.SpyObj;
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { GameItem } from '@common/interfaces/game-item';
describe('ChooseItemDialogComponent', () => {
    let component: ChooseItemDialogComponent;
    let fixture: ComponentFixture<ChooseItemDialogComponent>;
    let mockDialogRef: SpyObj<MatDialogRef<ChooseItemDialogComponent>>;
    const mockData = {
        inventory: [
            { id: 1, name: 'Item 1' },
            { id: 2, name: 'Item 2' },
        ] as GameItem[],
        newItem: { id: 3, name: 'New Item' } as GameItem,
    };

    beforeEach(async () => {
        mockDialogRef = jasmine.createSpyObj('MatDialogRef', ['close']);
        await TestBed.configureTestingModule({
            imports: [ChooseItemDialogComponent],
            providers: [
                { provide: MatDialogRef, useValue: mockDialogRef },
                { provide: MAT_DIALOG_DATA, useValue: mockData },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(ChooseItemDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize with the injected data', () => {
        expect(component.data.inventory).toEqual(mockData.inventory);
        expect(component.data.newItem).toEqual(mockData.newItem);
    });

    it('should close the dialog with the item ID when dropItem is called', () => {
        const testItemId = 1;
        component.dropItem(testItemId);
        expect(mockDialogRef.close).toHaveBeenCalledOnceWith(testItemId);
    });

    it('should close the dialog if the player refuses to drop an item in hi inventory', () => {
        component.refuseNewItem();
        expect(mockDialogRef.close).toHaveBeenCalledOnceWith(undefined);
    });
});
