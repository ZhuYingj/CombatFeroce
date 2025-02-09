import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatRadioButton, MatRadioGroup } from '@angular/material/radio';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FormPlayer } from '@app/interfaces/form-player';

const DEFAULT_VALUE = 4;

@Component({
    selector: 'app-character-form',
    imports: [FormsModule, MatRadioButton, MatRadioGroup, CommonModule, ReactiveFormsModule, MatTooltipModule, MatFormFieldModule, MatInputModule],
    templateUrl: './character-form.component.html',
    styleUrl: './character-form.component.scss',
})
export class CharacterFormComponent {
    @Output() formValidityChanged = new EventEmitter<boolean>();
    @Output() formInfoPlayer = new EventEmitter<FormPlayer>();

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

    nameForm = new FormGroup({
        name: new FormControl('', Validators.required),
        bonusValue: new FormControl('', Validators.required),
        dice6Value: new FormControl('', Validators.required),
        dice4Value: new FormControl('', Validators.required),
        selectedAvatar: new FormControl<null | number>(null, Validators.required),
    });

    constructor() {
        this.nameForm.statusChanges.subscribe(() => {
            setTimeout(() => {
                if (this.nameForm.valid) {
                    const formInfo: FormPlayer = {
                        name: this.nameForm.get('name')?.value || '',
                        dice6Value: this.nameForm.get('dice6Value')?.value || '',
                        dice4Value: this.nameForm.get('dice4Value')?.value || '',
                        imageAvatarUrl: this.selectedAvatar !== null ? this.avatars[this.selectedAvatar] : 'assets/avatar1.jpg',
                        stats: {
                            vie: this.vie,
                            rapidite: this.rapidite,
                            attaque: this.attaque,
                            defense: this.defense,
                        },
                    };
                    this.formInfoPlayer.emit(formInfo);
                }

                this.formValidityChanged.emit(this.nameForm.valid);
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
            this.rapidite = 4;
        } else if (this.bonusValue === 'rapidite') {
            this.rapidite += 2;
            this.vie = 4;
        }
    }

    syncDeValuesdice6() {
        if (this.dice6Value === 'attaque') {
            this.dice4Value = 'defense';
        } else if (this.dice6Value === 'defense') {
            this.dice4Value = 'attaque';
        }
    }

    syncDeValuesdice4() {
        if (this.dice4Value === 'attaque') {
            this.dice6Value = 'defense';
        } else if (this.dice4Value === 'defense') {
            this.dice6Value = 'attaque';
        }
    }
}
