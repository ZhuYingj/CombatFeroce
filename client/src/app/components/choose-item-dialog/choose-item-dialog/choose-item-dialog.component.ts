import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { GameItem } from '@common/interfaces/game-item';

@Component({
    selector: 'app-choose-item-dialog',
    imports: [],
    templateUrl: './choose-item-dialog.component.html',
    styleUrl: './choose-item-dialog.component.scss',
})
export class ChooseItemDialogComponent implements OnInit {
    constructor(
        public dialogRef: MatDialogRef<ChooseItemDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: { inventory: GameItem[]; newItem: GameItem },
    ) {}

    ngOnInit() {
        this.data.inventory = this.data.inventory.filter((item) => !!item);
    }

    dropItem(itemId: number) {
        this.dialogRef.close(itemId);
    }

    refuseNewItem(): void {
        this.dialogRef.close(undefined);
    }
}
