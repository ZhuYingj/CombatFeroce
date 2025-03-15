import { Component, EventEmitter, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppMaterialModule } from '@app/modules/material.module';

@Component({
    selector: 'app-home-button',
    imports: [AppMaterialModule, RouterLink],
    templateUrl: './home-button.component.html',
    styleUrl: './home-button.component.scss',
})
export class HomeButtonComponent {
    @Output() homeButtonClicked = new EventEmitter<void>();

    onClick() {
        this.homeButtonClicked.emit();
    }
}
