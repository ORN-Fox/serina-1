import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { describe, beforeEach, it, expect, vi } from 'vitest';
import { of } from 'rxjs';

import { LanguagesService } from '../languages/languages.service';
import { DataAccessorService } from '../data-accessor/data-accessor.service';
import { LocalStorageService } from '../local-storage/local-storage.service';
import { SettingsService } from './settings.service';

describe('SettingsService', () => {
  let service: SettingsService;
  let languagesService: LanguagesService;
  const storedSettings = {
    customTranslationsPathEnabled: false,
    customTranslationsPath: '',
    enableSortAscJson: true,
    keepLanguagesEdit: false,
    locale: 'en-US',
    theme: 'purple-green',
    selectedDisplayFormat: 'card',
    openedLanguages: ['en-US'],
    openedLevels: ['/language', 'account'],
    lastEditedLanguages: ['en-US', 'fr-FR']
  };

  beforeEach(() => {
    storedSettings.keepLanguagesEdit = false;
    TestBed.configureTestingModule({
      providers: [
        LanguagesService,
        { provide: MatSnackBar, useValue: { open: vi.fn() } },
        { provide: TranslateService, useValue: { use: vi.fn(), instant: vi.fn() } },
        { provide: DataAccessorService, useValue: { updateAdvancedSettings: () => of('') } },
        {
          provide: LocalStorageService,
          useValue: {
            isItemExist: () => true,
            getItem: () => storedSettings,
            setItem: vi.fn()
          }
        }
      ]
    });

    service = TestBed.inject(SettingsService);
    languagesService = TestBed.inject(LanguagesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('restores the selected language pair even when keeping the edit level is disabled', () => {
    service.getSettings();

    expect(languagesService.getLanguages()).toEqual(['en-US', 'fr-FR']);
    expect(languagesService.getLevels()).toEqual([]);
  });

  it('restores the saved edit level when keepLanguagesEdit is enabled', () => {
    storedSettings.keepLanguagesEdit = true;

    service.getSettings();

    expect(languagesService.getLevels()).toEqual(['/language', 'account']);
  });
});
