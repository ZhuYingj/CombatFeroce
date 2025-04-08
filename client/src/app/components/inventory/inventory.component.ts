import { Component, Input } from '@angular/core';
import { MatGridListModule } from '@angular/material/grid-list';
import { GameItem } from '@app/interfaces/game-item';

@Component({
    selector: 'app-inventory',
    imports: [MatGridListModule],
    templateUrl: './inventory.component.html',
    styleUrl: './inventory.component.scss',
})
export class InventoryComponent {
    @Input() inventory: GameItem[] = [];
    
    getItemIcon(item: GameItem | null | undefined): string | null {
        return item?.imagePath ?? null;
    }
    
    


}
