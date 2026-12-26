import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { describe, beforeEach, it, expect, vi } from 'vitest';
import { of } from 'rxjs';

import { DataAccessorService } from '@core/services/data-accessor/data-accessor.service';
import { LanguagesService } from '@core/services/languages/languages.service';
import { SettingsService } from '@core/services/settings/settings.service';
import { Settings } from '@core/models/settings/settings.model';

import { LanguagesComponent } from './languages.component';

describe('LanguagesComponent', () => {
  let httpClient: HttpClient;
  let httpTestingController: HttpTestingController;

  let component: LanguagesComponent;
  let fixture: ComponentFixture<LanguagesComponent>;
  let languagesService: LanguagesService;
  let settings: Settings;

  beforeEach(async () => {
    settings = new Settings();
    await TestBed.configureTestingModule({
    declarations: [LanguagesComponent],
    imports: [FormsModule,
        MatDialogModule,
        TranslateModule.forRoot()],
    providers: [
        { provide: MatDialogRef, useValue: {} },
        { provide: MAT_DIALOG_DATA, useValue: [] },
        MatSnackBar,
        LanguagesService,
        { provide: DataAccessorService, useValue: { getLanguages: () => of([]) } },
        {
          provide: SettingsService,
          useValue: {
            getSettings: () => settings,
            setSettings: (updatedSettings: Settings) => settings = updatedSettings
          }
        },
        { provide: Router, useValue: { navigate: vi.fn() } },
        provideHttpClient(withXhr(), withInterceptorsFromDi()),
        provideHttpClientTesting()
    ]
})
    .compileComponents();

    // Inject the http service and test controller for each test
    httpClient = TestBed.inject(HttpClient);
    httpTestingController = TestBed.inject(HttpTestingController);
    languagesService = TestBed.inject(LanguagesService);

    fixture = TestBed.createComponent(LanguagesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('restores saved levels when keeping edits with one selected language', () => {
    settings.keepLanguagesEdit = true;
    settings.openedLevels = ['/language', 'account', 'profile'];

    component.openLanguage('en-US');

    expect(languagesService.getLanguages()).toEqual(['en-US']);
    expect(languagesService.getLevels()).toEqual(settings.openedLevels);
  });

  it('restores both selected languages without restoring levels when keepLanguagesEdit is disabled', () => {
    settings.keepLanguagesEdit = false;
    settings.openedLevels = ['/language', 'account', 'profile'];
    settings.lastEditedLanguages = ['en-US', 'fr-FR'];

    component.openLanguage('fr-FR');

    expect(languagesService.getLanguages()).toEqual(['fr-FR', 'en-US']);
    expect(languagesService.getLevels()).toEqual([]);
  });
});
