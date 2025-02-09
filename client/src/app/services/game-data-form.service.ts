import { Injectable } from '@angular/core';
import { FormPlayer } from '@app/interfaces/form-player';
import { Game } from '@app/interfaces/game';

@Injectable({
  providedIn: 'root'
})
export class GameDataFormService {

  private selectedGame: Game | null = null;
  private formInfo: FormPlayer | null = null;
  private codeAcess: string | null = null;

  constructor() {}

  setSelectedGame (game : Game) {
    this.selectedGame = game;
  }
  
  getSelectedGame () {
    return this.selectedGame;
  }

  setFormInfo(form : FormPlayer) {
    this.formInfo = form;
  }

  getFormInfo() {
    return this.formInfo;
  }

  setCodeAccess(codeAccess : string) {
    this.codeAcess = codeAccess;
  }

  getCodeAccess() {
    return this.codeAcess;
  }

  clearStoredData() {
    this.selectedGame = null;
    this.formInfo = null;
    this.codeAcess = null;
  }

}
