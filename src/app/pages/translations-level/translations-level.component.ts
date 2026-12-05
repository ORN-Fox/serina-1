import { Component, OnDestroy, ChangeDetectionStrategy, inject } from '@angular/core';
import { Subscription } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { cloneDeep, isObject } from 'lodash';

import { BreadcrumbService } from '@core/services/breadcrumb/breadcrumb.service';
import { DataAccessorService } from '@core/services/data-accessor/data-accessor.service';
import { DataManagerService } from '@core/services/data-manager/data-manager.service';
import { LanguagesService } from '@core/services/languages/languages.service';
import { SettingsService } from '@core/services/settings/settings.service';

import { Language } from '@core/models/language/language.model';
import { Settings } from '@core/models/settings/settings.model';
import { Translation } from '@core/models/translation/translation.model';
import { TranslationsGroup } from '@core/models/translations-group/translations-group.model';

import { MenuToolbarComponent } from '@core/components/menu-toolbar/menu-toolbar.component';

@Component({
    selector: 'app-translations-level',
    templateUrl: './translations-level.component.html',
    styleUrls: ['./translations-level.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class TransaltionsLevelComponent implements OnDestroy {

  readonly router = inject(Router);
  readonly breadcrumbService = inject(BreadcrumbService);
  readonly dataAccessor = inject(DataAccessorService);
  readonly languagesService = inject(LanguagesService);
  readonly settingsService = inject(SettingsService);
  readonly snackBarService = inject(MatSnackBar);
  readonly translateService = inject(TranslateService);

  private breadcrumbSub: Subscription | null = null;

  languages: string[];
  language: Language;
  secondLanguage: Language;

  levels: string[];

  contentSource: any;

  translationsGroups: TranslationsGroup[];
  translations: Translation[];
  originalTranslations: Translation[];

  settings: Settings;

  constructor() {
    this.settings = this.settingsService.getSettings();
    console.log('settings', this.settings)

    this.languages = this.languagesService.getLanguages();
    this.language = new Language(this.languages[0], 0);
    console.log('constructor', this.languages, this.language);
    this.levels = this.languagesService.getLevels();
    console.log('levels', this.levels);

    if (this.levels.length == 0) {
      console.log('init', this.languages, BreadcrumbService.ROOT_BREADCRUMB_LEVEL);
      this.languagesService.addLevel(BreadcrumbService.ROOT_BREADCRUMB_LEVEL);
      this.breadcrumbService.addBreadcrumbLevel(this.languages[0], BreadcrumbService.ROOT_BREADCRUMB_LEVEL);
    }

    // if (this.secondLanguage) {
    //   this.languagesService.addLanguage(this.secondLanguage.code);
    // }

    this.levels = this.languagesService.getLevels();

    this.breadcrumbService.breadcrumbs$.subscribe(() => {
      if (!this.contentSource) {
        return;
      }
      this.getListGroupsAndTranslations(this.contentSource, this.languagesService.getLevels());
    });

    if (this.levels.length == 1 || !this.contentSource) {
      this.loadLanguage();
    }
  }

  ngOnDestroy() {
    this.breadcrumbSub?.unsubscribe();
  }

  loadLanguage() {
    this.dataAccessor.openLanguage(this.languages[0]).subscribe({
      next: (response: JSON) => {
        this.contentSource = response;
        this.getListGroupsAndTranslations(response, this.languagesService.getLevels());

        // if (!isUndefined(this.secondLanguage) && this.secondLanguage.code.length === 5) {
        //   $rootScope.secondLanguageIsValid = true;
        //   this.recoverSecondaryLanguage(this.secondLanguage)
        // }
      },
      error: (error: Response) => {
        this.snackBarService.open(this.translateService.instant('commons.toast.loadLanguage.fail'), undefined, { panelClass: 'app-notification-error' });
        console.error(`Error on open language ${this.languages[0]}`, error);
      }
    });
  }

  getListGroupsAndTranslations(content: Object, levels: string[]) {
    console.log('getListGroupsAndTranslations', content, levels)
    this.translationsGroups = [];
    this.translations = [];
    this.originalTranslations = [];

    if (levels.length > 0) {
      content = DataManagerService.getItem(content, levels);
    }

    for (const [key, value] of Object.entries(content)) {
      if (isObject(value)) {
        let translationsGroup = new TranslationsGroup(key);
        this.translationsGroups.push(translationsGroup);
      } else {
        let translation = new Translation(key, [value], true);
        this.translations.push(translation);
      }
    }

    this.originalTranslations = cloneDeep(this.translations);
  }

  onOpenTranslationGroup(event: { groupName: string }) {
    let groupName = event.groupName;
    MenuToolbarComponent.prototype.closeSearch();
    this.languagesService.addLevel(groupName);
    let href = this.languagesService.getLevelsToHref();
    this.breadcrumbService.addBreadcrumbLevel(groupName, href);
    // TODO this code add duplicate level and break code logic (need refactor)
    // this.settings.openedLevels.push(groupName);
    this.settingsService.setSettings(this.settings);
  }

  goToBack() {
    MenuToolbarComponent.prototype.closeSearch();

    if (this.languagesService.isRootLevel()) {
      this.languagesService.clear();
      if (!this.settings.keepLanguagesEdit) {
        this.settings.openedLanguages = [];
      }
      this.settings.openedLevels = [];
      this.settingsService.setSettings(this.settings);
      this.router.navigate(['/languages']);
    } else {
      this.languagesService.removeLastLevel();
      this.breadcrumbService.removeLastBreadcrumbLevel();
      this.settings.openedLevels.pop();
      this.settingsService.setSettings(this.settings);

      this.getListGroupsAndTranslations(this.contentSource, this.languagesService.getLevels());
    }
  onTranslationChanged(event: {
    action: MutationAction;
    translation: Translation;
    previousKey?: string;
  }) {
    this.languages.forEach((languageCode, index) => {
      const languageContent = this.getLanguageContent(languageCode);
      if (!languageContent) {
        return;
      }

      DataManagerService.applyTranslationChange(
        languageContent,
        this.levels,
        event.action,
        event.translation,
        index,
        event.previousKey
      );
    });
  }

  onGroupChanged(event: {
    action: MutationAction;
    groupName: string;
    originalGroupName?: string;
  }) {
    this.languages.forEach((languageCode) => {
      const languageContent = this.getLanguageContent(languageCode);
      if (!languageContent) {
        return;
      }

      DataManagerService.applyGroupChange(
        languageContent,
        this.levels,
        event.action,
        event.groupName,
        event.originalGroupName
      );
    });
  }
  }

}
