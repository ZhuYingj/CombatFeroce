import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { Router } from '@angular/router';

@Component({
    selector: 'app-game-create-form',
    imports: [MatFormFieldModule, MatSelectModule, FormsModule, MatRadioModule, ReactiveFormsModule, MatButtonModule, MatDialogModule],
    templateUrl: './game-create-form.component.html',
    styleUrl: './game-create-form.component.scss',
})
export class GameCreateFormComponent {
    createForm = new FormGroup({
        gamemode: new FormControl<string | null>(null, [Validators.required]),
        mapsize: new FormControl('', [Validators.required]),
    });
    private gameModeSelected: string;
    private gameSizeSelected: string;
    private router = inject(Router);

    submitMap() {
        this.gameModeSelected = this.createForm.get('gamemode')?.value || '';
        this.gameSizeSelected = this.createForm.get('mapsize')?.value || '';
        if (!this.gameModeSelected || !this.gameSizeSelected) return;
        this.router.navigate(['/edit'], { queryParams: { gamemode: `${this.gameModeSelected}`, gamesize: `${this.gameSizeSelected}` } });
    }
}
