import { TestBed } from '@angular/core/testing';
import { SocketTestHelper } from './socket-test-helper';

describe('SocketTestHelper', () => {
    let socketTestHelper: SocketTestHelper;

    beforeEach(() => {
        TestBed.configureTestingModule({ providers: [SocketTestHelper] });
        socketTestHelper = TestBed.inject(SocketTestHelper);
        // eslint-disable-next-line @typescript-eslint/no-empty-function
        spyOn(console, 'log').and.callFake(() => {});
    });

    it('should create an instance', () => {
        expect(new SocketTestHelper()).toBeTruthy();
    });

    it('should call emit', () => {
        expect(socketTestHelper.emit).toBeDefined();
    });

    it('should call emit without errors', () => {
        expect(() => socketTestHelper.emit('test')).not.toThrow();
    });

    it('should call disconnect', () => {
        expect(socketTestHelper.disconnect).toBeDefined();
    });

    it('should call disconnect without errors', () => {
        expect(() => socketTestHelper.disconnect()).not.toThrow();
    });

    it('should call peerSideEmit', () => {
        expect(socketTestHelper.peerSideEmit).toBeDefined();
    });

    it('should call peerSideEmit without errors', () => {
        expect(() => socketTestHelper.peerSideEmit('test')).not.toThrow();
    });
});
