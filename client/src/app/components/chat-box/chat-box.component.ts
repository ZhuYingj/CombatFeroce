import { CommonModule } from '@angular/common';
import { Component, inject, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { Message } from '@common/interfaces/message';

@Component({
  selector: 'app-chat-box',
  imports: [FormsModule, CommonModule],
  templateUrl: './chat-box.component.html',
  styleUrl: './chat-box.component.scss'
})
export class ChatBoxComponent {
  @Input() messages: Message[] = [];
  inGameService = inject(InGameService);
  newMessage: string = '';

  sendMessage() {
    if (this.newMessage.trim()) {
      console.log(this.inGameService.selfPlayer?.name);
      if(this.inGameService.selfPlayer) {
        const message: Message = {
            sender: this.inGameService.selfPlayer?.name,
            text: this.newMessage,
        }
        this.messages.push(message);
        this.newMessage = '';
        }
      }
    }
}
