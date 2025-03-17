import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, Routes } from '@angular/router';
import { FORM_PLAYER_MOCK } from '@common/constants/form-player-constants';
import { MOCK_LOBBY } from '@common/constants/mock-constants';
import { SocketClientService } from '../socket-client-service/socket-client.service';
import { InGameService } from './in-game.service';
import SpyObj = jasmine.SpyObj;
const routes: Routes = [];
describe('InGameService', () => {
    let service: InGameService;
    let routerSpy: SpyObj<Router>;
    let socketServiceSpy: SpyObj<SocketClientService>;
    
    beforeEach(() => {
        socketServiceSpy = jasmine.createSpyObj('SocketClientService', ['on', 'send', 'off']);
        routerSpy = jasmine.createSpyObj('Router', ['navigate']);
        TestBed.configureTestingModule({
            imports: [],
            providers: [
                { provide: SocketClientService, useValue: socketServiceSpy },
                { provide: Router, useValue: routerSpy },
                provideHttpClient(),
                provideRouter(routes),
            ],
        }).compileComponents();
        service = TestBed.inject(InGameService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('all attributes should reset after clearData', () => {
        service.lobby = MOCK_LOBBY;
        service.selfPlayer = FORM_PLAYER_MOCK;
        service.selectedAvatarIndex = 5;
        service.usedAvatars = [1, 2, 3];
        service.isJoinLobbyPage = true;
        service.clearData();
        expect(service.selfPlayer).toBeNull();
        expect(service.lobby).toBeNull();
        expect(service.selectedAvatarIndex).toBeNull();
        expect(service.usedAvatars).toEqual([]);
        expect(service.isJoinLobbyPage).toBeFalse();
    });
});
