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
  private isAdmin: boolean = false;

  constructor(private router: Router) {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.clearStoredData();
      }
    });
  }

  getAdmin() {
    return this.isAdmin;
  }

  setAdmin() {
    this.isAdmin = true;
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

  getSelectedGame(): Game | null {
    return this.selectedGame;
  }

  setFormInfo(form: FormPlayer) {
    this.formInfo = form;
  }

  getFormInfo(): FormPlayer | null {
    return this.formInfo;
  }

  setCodeAccess(codeAccess: string) {
    this.codeAcess = codeAccess;
  }

  getCodeAccess(): string | null {
    return this.codeAcess;
  }

  clearStoredData() {
    this.isAdmin = false;
    this.selectedGame = null;
    this.formInfo = null;
    this.codeAcess = null;
  }

}
