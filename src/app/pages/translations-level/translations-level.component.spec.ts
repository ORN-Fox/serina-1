import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideRouter } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { describe, beforeEach, afterEach, it, expect, vi } from 'vitest';
import { of } from 'rxjs';

import { BreadcrumbService } from '@core/services/breadcrumb/breadcrumb.service';
import { DataAccessorService } from '@core/services/data-accessor/data-accessor.service';
import { LanguagesService } from '@core/services/languages/languages.service';
import { SettingsService } from '@core/services/settings/settings.service';

import { MutationAction } from '@core/enums/mutationAction.enum';

import { Settings } from '@core/models/settings/settings.model';
import { Translation } from '@core/models/translation/translation.model';

import { MenuToolbarComponent } from '@core/components/menu-toolbar/menu-toolbar.component';

import { TransaltionsLevelComponent } from './translations-level.component';

describe('TransaltionsLevelComponent', () => {
  const contents: Record<string, Record<string, unknown>> = {
    'en-US': {
      greeting: 'Hello',
      account: { title: 'Account', profile: { name: 'Name' } }
    },
    'fr-FR': {
      greeting: 'Bonjour'
    }
  };

  let component: TransaltionsLevelComponent;
  let languagesService: LanguagesService;
  let settings: Settings;
  let createGroup: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    createGroup = vi.fn().mockReturnValue(of(undefined));
    settings = new Settings();
    TestBed.configureTestingModule({
      providers: [
        BreadcrumbService,
        LanguagesService,
        provideRouter([]),
        {
          provide: DataAccessorService,
          useValue: {
            openLanguage: (code: string) => of(JSON.parse(JSON.stringify(contents[code]))),
            createGroup
          }
        },
        {
          provide: SettingsService,
          useValue: {
            getSettings: () => settings,
            setSettings: (updatedSettings: Settings) => settings = updatedSettings
          }
        },
        { provide: MatSnackBar, useValue: { open: () => undefined } },
        { provide: TranslateService, useValue: { instant: (key: string) => key } }
      ]
    });

    languagesService = TestBed.inject(LanguagesService);
    languagesService.setLanguages(['en-US']);
    component = TestBed.runInInjectionContext(() => new TransaltionsLevelComponent());
  });

  afterEach(() => component.ngOnDestroy());

  it('loads the primary language', () => {
    expect(component.language.code).toBe('en-US');
    expect(component.translations[0].values).toEqual(['Hello']);
  });

  it('reopens the secondary language restored in LanguagesService', () => {
    languagesService.setLanguages(['en-US', 'fr-FR']);
    component.ngOnDestroy();
    component = TestBed.runInInjectionContext(() => new TransaltionsLevelComponent());

    expect(component.languages).toEqual(['en-US', 'fr-FR']);
    expect(component.translations[0].values).toEqual(['Hello', 'Bonjour']);
  });

  it('loads the secondary values and swaps the active pair in order', () => {
    component.onConfirmSecondLanguage({ languageCode: 'fr-FR' });

    expect(component.languages).toEqual(['en-US', 'fr-FR']);
    expect(component.translations[0].values).toEqual(['Hello', 'Bonjour']);
    expect(createGroup).toHaveBeenCalledWith('account', ['fr-FR'], null);

    component.onSwapLanguages();

    expect(component.languages).toEqual(['fr-FR', 'en-US']);
    expect(languagesService.getLanguages()).toEqual(['fr-FR', 'en-US']);
    expect(settings.lastEditedLanguages).toEqual(['fr-FR', 'en-US']);
    expect(component.translations[0].values).toEqual(['Bonjour', 'Hello']);
  });

  it('creates missing groups in the secondary language at nested levels', () => {
    component.onConfirmSecondLanguage({ languageCode: 'fr-FR' });
    component.onOpenTranslationGroup({ groupName: 'account' });

    expect(createGroup).toHaveBeenCalledWith('profile', ['fr-FR'], 'account');
    expect(component.secondLanguageJson.account.profile).toEqual({});
  });

  it('updates both cached languages after creating a translation and group', () => {
    component.onConfirmSecondLanguage({ languageCode: 'fr-FR' });
    const translation = new Translation('welcome', ['Welcome', 'Bienvenue'], true);

    component.onTranslationChanged({ action: MutationAction.Create, translation });
    component.onGroupChanged({ action: MutationAction.Create, groupName: 'settings' });

    expect(component.languageJson.welcome).toBe('Welcome');
    expect(component.secondLanguageJson.welcome).toBe('Bienvenue');
    expect(component.languageJson.settings).toEqual({});
    expect(component.secondLanguageJson.settings).toEqual({});
  });

  it('updates both cached languages after creating a nested translation', () => {
    component.onConfirmSecondLanguage({ languageCode: 'fr-FR' });
    component.onOpenTranslationGroup({ groupName: 'account' });
    const translation = new Translation('welcome', ['Welcome', 'Bienvenue'], true);

    component.onTranslationChanged({ action: MutationAction.Create, translation });

    expect(component.languageJson.account.welcome).toBe('Welcome');
    expect(component.secondLanguageJson.account.welcome).toBe('Bienvenue');
  });

  it('updates and removes cached translations in both languages', () => {
    component.onConfirmSecondLanguage({ languageCode: 'fr-FR' });
    const translation = new Translation('greeting', ['Hi', 'Salut'], true);

    component.onTranslationChanged({ action: MutationAction.Update, translation, previousKey: 'greeting' });

    expect(component.languageJson.greeting).toBe('Hi');
    expect(component.secondLanguageJson.greeting).toBe('Salut');

    component.onTranslationChanged({ action: MutationAction.Delete, translation });

    expect(component.languageJson.greeting).toBeUndefined();
    expect(component.secondLanguageJson.greeting).toBeUndefined();
  });

  it('renames and removes cached groups in both languages', () => {
    component.onConfirmSecondLanguage({ languageCode: 'fr-FR' });

    component.onGroupChanged({ action: MutationAction.Update, originalGroupName: 'account', groupName: 'profile' });

    expect(component.languageJson.profile).toEqual({ title: 'Account', profile: { name: 'Name' } });
    expect(component.secondLanguageJson.profile).toEqual({});

    component.onGroupChanged({ action: MutationAction.Delete, groupName: 'profile' });

    expect(component.languageJson.profile).toBeUndefined();
    expect(component.secondLanguageJson.profile).toBeUndefined();
  });

  it('clears the secondary language and returns to a single value', () => {
    component.onConfirmSecondLanguage({ languageCode: 'fr-FR' });
    component.onConfirmSecondLanguage({ languageCode: '' });

    expect(component.languages).toEqual(['en-US']);
    expect(languagesService.getLanguages()).toEqual(['en-US']);
    expect(settings.lastEditedLanguages).toEqual(['en-US']);
    expect(component.translations[0].values).toEqual(['Hello']);
  });

  it('returns one level and updates the list through the breadcrumb subscription', () => {
    component.onOpenTranslationGroup({ groupName: 'account' });
    component.onOpenTranslationGroup({ groupName: 'profile' });
    expect(component.translations[0].key).toBe('name');

    vi.spyOn(MenuToolbarComponent.prototype, 'closeSearch').mockImplementation(() => undefined);
    component.goToBack();

    expect(languagesService.getLevels()).toEqual(['/language', 'account']);
    expect(component.translations[0].key).toBe('title');
  });

  it('persists the active path and rebuilds breadcrumbs when the page is recreated', () => {
    component.onOpenTranslationGroup({ groupName: 'account' });
    component.onOpenTranslationGroup({ groupName: 'profile' });

    expect(settings.openedLevels).toEqual(['/language', 'account', 'profile']);

    component.ngOnDestroy();
    component = TestBed.runInInjectionContext(() => new TransaltionsLevelComponent());

    const breadcrumbs = TestBed.inject(BreadcrumbService).getBreadcrumbs();
    expect(breadcrumbs.map(breadcrumb => [breadcrumb.label, breadcrumb.href])).toEqual([
      ['en-US', '/language'],
      ['account', '/language/account'],
      ['profile', '/language/account/profile']
    ]);
    expect(component.translations[0].key).toBe('name');
  });
});
