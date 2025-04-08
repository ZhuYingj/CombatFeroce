import { TestBed } from '@angular/core/testing';
import { SocketTestHelper } from '@app/classes/socket-test-helper';
import { AppComponent } from '@app/pages/app/app.component';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { Socket } from 'socket.io-client';
import SpyObj = jasmine.SpyObj;

describe('AppComponent', () => {
    let component: AppComponent;
    let socketServiceMock: SpyObj<SocketClientService>;
    let socketHelper: SocketTestHelper;

    beforeEach(async () => {
        socketHelper = new SocketTestHelper();
        socketServiceMock = jasmine.createSpyObj('SocketClientService', ['connect', 'isSocketAlive']);
        socketServiceMock.socket = socketHelper as unknown as Socket;

        await TestBed.configureTestingModule({
            providers: [{ provide: SocketClientService, useValue: socketServiceMock }],
            imports: [AppComponent],
        }).compileComponents();
    });

    beforeEach(() => {
        const fixture = TestBed.createComponent(AppComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should get the id of the socket', () => {
        socketServiceMock.socket.id = '123';
        const socketId = component.socketId;
        expect(socketId).toEqual('123');
    });

    it('should create the app', () => {
        const fixture = TestBed.createComponent(AppComponent);
        const app = fixture.componentInstance;
        expect(app).toBeTruthy();
    });

    it('should handle connect event', () => {
        /* eslint-disable-next-line @typescript-eslint/no-empty-function */
        socketServiceMock.connect.and.callFake(() => {});
        socketServiceMock.isSocketAlive.and.returnValue(true);
        component['connect']();
        expect(component['socketService'].connect).toHaveBeenCalled();
    });

    it('should return empty string if socket id is undefined', () => {
        socketServiceMock.socket.id = undefined;
        const socketId = component.socketId;
        expect(socketId).toEqual('');
    });

    it('should return socket id if socket id is defined', () => {
        socketServiceMock.socket.id = '456';
        const socketId = component.socketId;
        expect(socketId).toEqual('456');
    });
});
