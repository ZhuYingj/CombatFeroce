import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { Tile } from '@common/interfaces/tile';
import { ViewOnlyTileComponent } from './view-only-tile.component';

describe('ViewOnlyTileComponent', () => {
    let component: ViewOnlyTileComponent;
    let fixture: ComponentFixture<ViewOnlyTileComponent>;
    let dialogSpy: jasmine.SpyObj<MatDialog>;

    const mockTile: Tile = { image: '' } as Tile;
    beforeEach(async () => {
        dialogSpy = jasmine.createSpyObj('MatDialog', ['open']);
        await TestBed.configureTestingModule({
            imports: [ViewOnlyTileComponent],
            providers: [{ provide: MatDialog, useValue: dialogSpy }],
        }).compileComponents();

        fixture = TestBed.createComponent(ViewOnlyTileComponent);
        component = fixture.componentInstance;
        component.tile = mockTile;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should open dialog on right click', () => {
        const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
        component.onRightClick(event);
        expect(dialogSpy.open).toHaveBeenCalled();
    });
});
