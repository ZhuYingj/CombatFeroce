import { Component, Input } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
    selector: 'app-water',
    imports: [MatTooltipModule],
    templateUrl: './water.component.html',
    styleUrl: './water.component.scss',
})
export class WaterComponent {
    @Input() isSelected: boolean = false;
    isHovered: boolean = false;
}
