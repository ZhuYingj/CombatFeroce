import { Component, Input } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
    selector: 'app-water',
    imports: [MatTooltipModule],
    templateUrl: './water.component.html',
    styleUrl: './water.component.scss',
})
export class WaterComponent {
    isHovered: boolean = false;
    @Input() isSelected: boolean = false;
}
