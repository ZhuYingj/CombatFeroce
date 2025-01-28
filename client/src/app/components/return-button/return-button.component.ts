import { Component } from '@angular/core';
import { AppMaterialModule } from '@app/modules/material.module';

@Component({
    selector: 'app-return-button',
    imports: [AppMaterialModule],
    templateUrl: './return-button.component.html',
    styleUrl: './return-button.component.scss',
})
export class ReturnButtonComponent {
    goPreviousPage(): void {
        window.history.back();
    }
}
