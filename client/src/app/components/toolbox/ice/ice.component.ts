import { Component, Input } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
    selector: 'app-ice',
    imports: [MatTooltipModule],
    templateUrl: './ice.component.html',
    styleUrl: './ice.component.scss',
})
export class IceComponent {
    isHovered: boolean = false;
    @Input() isSelected: boolean = false;
}
