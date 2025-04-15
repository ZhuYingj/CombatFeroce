import { CommonModule, DatePipe } from '@angular/common';
import { Component, EventEmitter, inject, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { JournalComponent } from '@app/components/journal/journal.component';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { SocketEvents } from '@common/enums/socket-event';
import { Message } from '@common/interfaces/message';

@Component({
    selector: 'app-chat-box',
    imports: [FormsModule, CommonModule, JournalComponent],
    templateUrl: './chat-box.component.html',
    styleUrl: './chat-box.component.scss',
    providers: [DatePipe],
})
export class ChatBoxComponent implements OnInit, OnDestroy {
    @Output() typingStatus = new EventEmitter<boolean>();
    @Input() showTabs: boolean = true;

    newMessage: string = '';
    activeTab: string = 'chat';
    private inGameService = inject(InGameService);
    private datePipe = inject(DatePipe);
    private socketService = inject(SocketClientService);

    get selfPlayerName() {
        return this.inGameService.selfPlayer?.name;
    }

    get messages() {
        return this.inGameService.messages;
    }

    ngOnInit() {
        this.socketService.on(SocketEvents.Message, (message: Message) => {
            this.inGameService.messages.push(message);
            this.scrollAfterMessage();
        });
    }

    sendMessage() {
        if (this.newMessage.trim())
            if (this.inGameService.selfPlayer) {
                const message: Message = {
                    sender: this.inGameService.selfPlayer?.name,
                    text: this.newMessage,
                    time: this.datePipe.transform(new Date(), 'HH:mm:ss'),
                };
                this.socketService.send(SocketEvents.SendMessage, { lobbyCode: this.inGameService.lobby?.code, message });
                this.newMessage = '';
            }
    }

    scrollAfterMessage() {
        setTimeout(() => {
            const chatContainer = document.querySelector('.chat-messages');
            if (chatContainer) chatContainer.scrollTop = chatContainer.scrollHeight;
        });
    }

    ngOnDestroy() {
        this.socketService.off(SocketEvents.Message);
    }
}
