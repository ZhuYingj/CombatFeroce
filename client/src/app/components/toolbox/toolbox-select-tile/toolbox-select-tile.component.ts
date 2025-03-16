import { Component, Input } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
    selector: 'app-toolbox-select-tile',
    imports: [MatTooltipModule],
    templateUrl: './toolbox-select-tile.component.html',
    styleUrl: './toolbox-select-tile.component.scss',
})
export class ToolboxSelectTileComponent {
    @Input() isSelected: boolean = false;
    @Input() type: string;
    @Input() tooltip: string;
    isHovered: boolean = false;
}
