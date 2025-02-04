import { Injectable } from '@angular/core';
import { GameItem } from '@app/interfaces/GameObject';

@Injectable({
  providedIn: 'root'
})
export class DragDropService {
  currentDragged: GameItem | null = null;
  dragStart(gameItem: GameItem){
    this.currentDragged = gameItem;
  }
  constructor() { }
}
