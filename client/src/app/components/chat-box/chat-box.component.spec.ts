import { ComponentFixture, TestBed } from '@angular/core/testing';

//import { InGameService } from '@app/services/in-game-services/in-game.service';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { FORM_PLAYER_MOCK } from '@common/constants/form-player-constants';
import { Message } from '@common/interfaces/message';
import { ChatBoxComponent } from './chat-box.component';

describe('ChatBoxComponent', () => {
  let component: ChatBoxComponent;
  let fixture: ComponentFixture<ChatBoxComponent>;
  let inGameServiceSpy: jasmine.SpyObj<InGameService>;
  let socketServiceSpy: jasmine.SpyObj<SocketClientService>;
  beforeEach(async () => {
    inGameServiceSpy = jasmine.createSpyObj('InGameService', ['']);
    socketServiceSpy = jasmine.createSpyObj('SocketClientService', ['on', 'send', 'off']);
    await TestBed.configureTestingModule({
      imports: [ChatBoxComponent],
      providers: [
        { provide: InGameService, useValue: inGameServiceSpy },
        { provide: SocketClientService, useValue: socketServiceSpy }
      ],
    })
    .compileComponents();
    inGameServiceSpy.messages = [];
    fixture = TestBed.createComponent(ChatBoxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should send message', () => {
    component.newMessage = " hello";
    inGameServiceSpy.selfPlayer = FORM_PLAYER_MOCK;
    component.sendMessage();
    expect(socketServiceSpy.on).toHaveBeenCalled();
    expect(component.newMessage).toEqual("");
  });

  it('should push message to inGameService messages array on event', () => {
    const mockMessage: Message = {
      sender: 'Hello',
      text: 'HelloWord',
      time: '12:30 PM',
    };
    socketServiceSpy.on.and.callFake((event: string, action: (usedAvatars: any) => void) => {
        if (event === 'message') action(mockMessage);
    });
    component.ngOnInit();
    expect(inGameServiceSpy.messages.length).toBeGreaterThan(0);
  });
});
