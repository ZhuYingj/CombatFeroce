/* eslint-disable max-classes-per-file */ // Pour les mocks des components
import { provideHttpClient, withFetch } from '@angular/common/http';
import { Component } from '@angular/core';
import { ComponentFixture, MetadataOverride, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { MapComponent } from '@app/components/map/map.component';
import { ObjectToolbarComponent } from '@app/components/object-toolbar/object-toolbar.component';
import { ToolboxComponent } from '@app/components/toolbox/toolbox.component';
import { EditPageComponent } from '@app/pages/edit-page/edit-page.component';
import { EditGameService } from '@app/services/edit-game-services/edit-game.service';
import { MapEditService } from '@app/services/map-edit-services/map-edit.service';
import { of } from 'rxjs';
import SpyObj = jasmine.SpyObj;

@Component({
    selector: 'app-toolbox',
    standalone: true,
    template: '',
})
export class MockToolboxComponent {}

@Component({
    selector: 'app-map',
    standalone: true,
    template: '',
})
export class MockMapComponent {}

@Component({
    selector: 'app-object-toolbar',
    standalone: true,
    template: '',
})
export class MockObjectToolbarComponent {}

describe('EditPageComponent', () => {
    let component: EditPageComponent;
    let fixture: ComponentFixture<EditPageComponent>;
    let editGameServiceSpy: SpyObj<EditGameService>;
    let mapEditServiceSpy: SpyObj<MapEditService>;

    beforeEach(async () => {
        const overrideInfo: MetadataOverride<Component> = {
            add: {
                imports: [MockToolboxComponent, MockMapComponent, MockObjectToolbarComponent],
            },
            remove: {
                imports: [ToolboxComponent, MapComponent, ObjectToolbarComponent],
            },
        };
        TestBed.overrideComponent(EditPageComponent, overrideInfo);

        editGameServiceSpy = jasmine.createSpyObj('EditGameService', ['initializeEditPage', 'currentGame']);
        mapEditServiceSpy = jasmine.createSpyObj('MapEditService', ['resetMap']);
        await TestBed.configureTestingModule({
            imports: [EditPageComponent],
            providers: [
                provideHttpClient(withFetch()),
                { provide: ActivatedRoute, useValue: { params: of({ id: 123 }) } },
                { provide: EditGameService, useValue: editGameServiceSpy },
                { provide: MapEditService, useValue: mapEditServiceSpy },
            ],
        }).compileComponents();
    });
    beforeEach(() => {
        fixture = TestBed.createComponent(EditPageComponent);
        component = fixture.debugElement.componentInstance;
        fixture.autoDetectChanges();
    });

    it('should create without dependencies', () => {
        expect(component).toBeTruthy();
        expect(editGameServiceSpy.initializeEditPage).toHaveBeenCalled();
        expect(mapEditServiceSpy.resetMap).toHaveBeenCalled();
    });
});
