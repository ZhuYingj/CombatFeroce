import { Injectable } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { FormPlayer } from '@app/interfaces/form-player';
import { Game } from '@app/interfaces/game';

@Injectable({
  providedIn: 'root'
})
export class GameDataFormService {

  private selectedGame: Game | null = null;
  private formInfo: FormPlayer | null = null;
  private codeAcess: string | null = null;

  constructor(private router: Router) {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.clearStoredData();
      }
    });
  }

  setSelectedGame(game: Game) {
    this.selectedGame = game;
  }

  clearSelectedGame(): void {
    this.selectedGame = null;
  }

  isGameAndFormValid(): boolean {
    return this.selectedGame !== null && this.formInfo !== null;
  }

  getSelectedGame() {
    return this.selectedGame;
  }

  setFormInfo(form: FormPlayer) {
    this.formInfo = form;
  }

  getFormInfo() {
    return this.formInfo;
  }

  setCodeAccess(codeAccess: string) {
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
