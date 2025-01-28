import { Component, Input } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
    selector: 'app-wall',
    imports: [MatTooltipModule],
    templateUrl: './wall.component.html',
    styleUrl: './wall.component.scss',
})
export class WallComponent {
    isHovered: boolean = false;
    @Input() isSelected: boolean = false;
}
