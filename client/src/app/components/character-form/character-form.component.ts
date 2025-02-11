import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatRadioButton, MatRadioGroup } from '@angular/material/radio';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FormPlayer } from '@app/interfaces/form-player';
import { GameDataFormService } from '@app/services/game-data-form.service';

const DEFAULT_VALUE = 4;

@Component({
    selector: 'app-character-form',
    imports: [FormsModule, MatRadioButton, MatRadioGroup, CommonModule, ReactiveFormsModule, MatTooltipModule, MatFormFieldModule, MatInputModule],
    templateUrl: './character-form.component.html',
    styleUrl: './character-form.component.scss',
})
export class CharacterFormComponent {
    avatars = [
        'assets/avatar1.jpg',
        'assets/avatar2.jpg',
        'assets/avatar3.png',
        'assets/avatar4.png',
        'assets/avatar5.png',
        'assets/avatar6.png',
        'assets/avatar7.png',
        'assets/avatar8.png',
        'assets/avatar9.png',
        'assets/avatar10.jpg',
        'assets/avatar11.png',
        'assets/avatar12.png',
    ];
    selectedAvatar: number | null = null;
    vie = DEFAULT_VALUE;
    rapidite = DEFAULT_VALUE;
    attaque = DEFAULT_VALUE;
    defense = DEFAULT_VALUE;
    bonusValue: string = '';
    dice6Value: string = '';
    dice4Value: string = '';
    name : string = '';

    nameForm = new FormGroup({
        name: new FormControl('', Validators.required),
        bonusValue: new FormControl('', Validators.required),
        dice6Value: new FormControl('', Validators.required),
        dice4Value: new FormControl('', Validators.required),
        selectedAvatar: new FormControl<null | number>(null, Validators.required),
    });

    constructor(private gameDataFormService: GameDataFormService) {

        this.nameForm.get('name')?.valueChanges.subscribe(value => {
            this.name = value || ''; 
        });
    
        this.nameForm.statusChanges.subscribe((status) => {
            setTimeout(() => {
                if (this.nameForm.valid) {
                    this.updateGameDataForm();
                }
            });
        });
    }

    selectAvatar(index: number) {
        this.selectedAvatar = index;
        this.nameForm.get('selectedAvatar')?.setValue(index);
    }

    attributeChange() {
        if (this.bonusValue === 'vie') {
            this.vie += 2;
            this.rapidite = DEFAULT_VALUE;
        } else if (this.bonusValue === 'rapidite') {
            this.rapidite += 2;
            this.vie = DEFAULT_VALUE;
        }
    }

    syncDeValuesdice6() {
        this.syncDiceValues('dice6Value', 'dice4Value');
    }
    
    syncDeValuesdice4() {
        this.syncDiceValues('dice4Value', 'dice6Value');
    }

    private syncDiceValues(source: 'dice6Value' | 'dice4Value', target: 'dice6Value' | 'dice4Value') {
        if (this[source] === 'attaque') {
            this[target] = 'defense';
        } else if (this[source] === 'defense') {
            this[target] = 'attaque';
        }
    }

    private updateGameDataForm() {
        const formInfo: FormPlayer = {
            name: this.name,
            dice6Value: this.dice6Value,
            dice4Value: this.dice4Value,
            imageAvatarUrl: this.avatars[this.selectedAvatar ?? 0],
            stats: {
                vie: this.vie,
                rapidite: this.rapidite,
                attaque: this.attaque,
                defense: this.defense,
            },
        };
        this.gameDataFormService.formInfo = formInfo;
    }

}