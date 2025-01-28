import { Component, Input } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
    selector: 'app-door',
    imports: [MatTooltipModule],
    templateUrl: './door.component.html',
    styleUrl: './door.component.scss',
})
export class DoorComponent {
    isHovered: boolean = false;
    @Input() isSelected: boolean = false;
}
