import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { TileInfoDialogComponent } from '@app/components/tile-info-dialog/tile-info-dialog.component';
import { InGameService } from '@app/services/in-game-services/in-game.service';
import { SocketClientService } from '@app/services/socket-client-service/socket-client.service';
import { Tile } from '@common/interfaces/tile';
import { ViewOnlyTileComponent } from './view-only-tile.component';

describe('ViewOnlyTileComponent', () => {
    let component: ViewOnlyTileComponent;
    let fixture: ComponentFixture<ViewOnlyTileComponent>;
    let dialogSpy: jasmine.SpyObj<MatDialog>;
    let socketClientServiceSpy: jasmine.SpyObj<SocketClientService>;
    let inGameServiceSpy: jasmine.SpyObj<InGameService>;


    const mockTile: Tile = { image: '' } as Tile;
    beforeEach(async () => {
        dialogSpy = jasmine.createSpyObj('MatDialog', ['open']);
        socketClientServiceSpy = jasmine.createSpyObj('SocketClientService', ['on', 'off']);
        inGameServiceSpy = jasmine.createSpyObj('InGameService', ['']);

        await TestBed.configureTestingModule({
            imports: [ViewOnlyTileComponent],
            providers: [
                { provide: MatDialog, useValue: dialogSpy },
                { provide: SocketClientService, useValue: socketClientServiceSpy },
                { provide: MatDialog, InGameService: inGameServiceSpy },
            ],

        }).compileComponents();

        fixture = TestBed.createComponent(ViewOnlyTileComponent);
        component = fixture.componentInstance;
        component.tile = mockTile;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should emit rightClick event when right-clicked', () => {
        spyOn(component.rightClick, 'emit');

        const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
        component.onRightClick(event);

        expect(component.rightClick.emit).toHaveBeenCalledWith(mockTile);
    });

    it('should open the dialog with the correct tile data when openInfoDialog is called', () => {
        component.openInfoDialog();

        expect(dialogSpy.open).toHaveBeenCalledWith(TileInfoDialogComponent, {
            data: component.tile,
        });
    });
});
