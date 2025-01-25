import { Component } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { RouterLink, Router } from '@angular/router';

@Component({
    selector: 'app-game-create-form',
    imports: [MatFormFieldModule, MatSelectModule, FormsModule, MatRadioModule, ReactiveFormsModule, MatButtonModule, MatDialogModule, RouterLink],
    templateUrl: './game-create-form.component.html',
    styleUrl: './game-create-form.component.scss',
    
})
export class GameCreateFormComponent {
    gameModeSelected:string;
    gameSizeSelected:string;
    redirectRoute:string;
    constructor(private router:Router){}

    createForm = new FormGroup({
        gamemode: new FormControl('', [Validators.required]),
        mapsize: new FormControl('', [Validators.required]),
    });

    submitMap(){
        this.redirectRoute = `{gamemode:'${this.gameModeSelected}', gamesize:'${this.gameSizeSelected}'}`
        console.log(`game mode: ${this.gameModeSelected}, game size: ${this.gameSizeSelected}`);
        this.router.navigate(['/edit'],{queryParams:{gamemode:`${this.gameModeSelected}`, gamesize:`${this.gameSizeSelected}`}});
    }
}
