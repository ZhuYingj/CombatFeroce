import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatRadioButton, MatRadioGroup } from '@angular/material/radio';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FormPlayer } from '@app/interfaces/form-player';

@Component({
    selector: 'app-character-form',
    imports: [FormsModule, MatRadioButton, MatRadioGroup, CommonModule, ReactiveFormsModule, MatTooltipModule],
    templateUrl: './character-form.component.html',
    styleUrl: './character-form.component.scss',
})
export class CharacterFormComponent {
    @Output() formValidityChanged = new EventEmitter<boolean>();
    @Output() formInfoPlayer = new EventEmitter<FormPlayer>();

    DEFAULT_VALUE = 4;
    avatars = ['assets/avatar1.jpg', 'assets/avatar2.jpg'];
    selectedAvatar: number | null = null;
    vie = this.DEFAULT_VALUE;
    rapidite = this.DEFAULT_VALUE;
    attaque = this.DEFAULT_VALUE;
    defense = this.DEFAULT_VALUE;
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
