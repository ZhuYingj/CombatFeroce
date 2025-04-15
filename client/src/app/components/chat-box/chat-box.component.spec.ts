import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { FORM_PLAYER_MOCK } from '@common/constants/form-player-constants';
import { Message } from '@common/interfaces/message';
import { ChatBoxComponent } from './chat-box.component';
/* eslint-disable @typescript-eslint/no-explicit-any */ // Pour les methodes privées
describe('ChatBoxComponent', () => {
    let component: ChatBoxComponent;
    let fixture: ComponentFixture<ChatBoxComponent>;
    let inGameServiceSpy: jasmine.SpyObj<InGameService>;
    let socketServiceSpy: jasmine.SpyObj<SocketClientService>;
    const mockMessage: Message = {
        sender: 'Hello',
        text: 'HelloWord',
        time: '12:30 PM',
    };
    beforeEach(async () => {
        inGameServiceSpy = jasmine.createSpyObj('InGameService', ['']);
        socketServiceSpy = jasmine.createSpyObj('SocketClientService', ['on', 'send', 'off']);
        await TestBed.configureTestingModule({
            imports: [ChatBoxComponent],
            providers: [
                { provide: InGameService, useValue: inGameServiceSpy },
                { provide: SocketClientService, useValue: socketServiceSpy },
            ],
        }).compileComponents();
        inGameServiceSpy.messages = [];
        fixture = TestBed.createComponent(ChatBoxComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should send message', () => {
        component.newMessage = ' hello';
        inGameServiceSpy.selfPlayer = FORM_PLAYER_MOCK;
        component.sendMessage();
        expect(socketServiceSpy.on).toHaveBeenCalled();
        expect(component.newMessage).toEqual('');
    });

    it('should push message to inGameService messages array on event', () => {
        socketServiceSpy.on.and.callFake((event: string, action: (usedAvatars: any) => void) => {
            if (event === 'message') action(mockMessage);
        });
        component.ngOnInit();
        expect(inGameServiceSpy.messages.length).toBeGreaterThan(0);
    });

    it('should scroll to the bottom after a message is received', fakeAsync(() => {
        const scrollHeight = 500;
        const querySelectorSpy = spyOn(document, 'querySelector').and.returnValue({
            scrollTop: 0,
            scrollHeight,
        } as HTMLElement);
        socketServiceSpy.on.and.callFake((event: string, action: (usedAvatars: any) => void) => {
            if (event === 'message') action(mockMessage);
        });
        component.ngOnInit();
        tick();
        const chatMessagesElement = document.querySelector('.chat-messages') as HTMLElement;
        expect(querySelectorSpy).toHaveBeenCalledWith('.chat-messages');
        expect(chatMessagesElement.scrollTop).toBe(scrollHeight);
    }));
});
