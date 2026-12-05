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

import { MutationAction } from '@core/enums/mutationAction.enum';

import { BreadcrumbLevel } from '@core/models/breadcrumb-level/breadcrumb-level.model';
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
  private readonly secondaryGroupsBeingCreated = new Set<string>();

  languages: string[];
  language: Language;
  secondLanguage: Language | undefined;

  levels: string[];

  languageJson: any;
  secondLanguageJson: any;

  translationsGroups: TranslationsGroup[];
  translations: Translation[];
  originalTranslations: Translation[];

  settings: Settings;

  shouldDisableSwap: boolean;

  constructor() {
    this.settings = this.settingsService.getSettings();
    this.languages = this.languagesService.getLanguages();
    this.language = new Language(this.languages[0]);
    if (this.languages.length > 1) {
      this.secondLanguage = new Language(this.languages[1]);
    }
    this.levels = this.languagesService.getLevels();

    if (this.levels[0] !== BreadcrumbService.ROOT_BREADCRUMB_LEVEL) {
      this.languagesService.clearLevels();
      this.languagesService.addLevel(BreadcrumbService.ROOT_BREADCRUMB_LEVEL);
    }

    this.levels = this.languagesService.getLevels();
    this.breadcrumbService.setBreadcrumbs(this.levels.map((level, index) => {
      const href = index === 0
        ? BreadcrumbService.ROOT_BREADCRUMB_LEVEL
        : `${BreadcrumbService.ROOT_BREADCRUMB_LEVEL}/${this.levels.slice(1, index + 1).join('/')}`;
      return new BreadcrumbLevel(index === 0 ? this.getRootBreadcrumbLabel() : level, href);
    }));
    this.shouldDisableSwap = this.shouldDisableSwapAction();

    // Handle levels navigation event
    this.breadcrumbSub = this.breadcrumbService.breadcrumbs$.subscribe(() => {      
      if (!this.languageJson) {
        return;
      }

      this.levels = this.languagesService.getLevels();
      this.shouldDisableSwap = this.shouldDisableSwapAction();
      this.getListGroupsAndTranslations(this.languageJson, this.levels);
    });

    if (this.levels.length == 1 || !this.languageJson) {
      this.loadLanguage();
    }
  }

  ngOnDestroy() {
    this.breadcrumbSub?.unsubscribe();
  }

  loadLanguage() {
    this.dataAccessor.openLanguage(this.language.code).subscribe({
      next: (response) => {
        this.languageJson = response;
        this.getListGroupsAndTranslations(response, this.languagesService.getLevels());
        if (this.secondLanguage) {
          this.loadSecondLanguage(this.secondLanguage.code);
        }
      },
      error: (error) => {
        this.snackBarService.open(this.translateService.instant('commons.toast.loadLanguage.fail'), undefined, { panelClass: 'app-notification-error' });
        console.error(`Error on open language ${this.language.code}`, error);
      }
    });
  }

  getListGroupsAndTranslations(content: any, levels: string[]) {
    this.translationsGroups = [];
    this.translations = [];
    this.originalTranslations = [];

    if (levels.length > 0) {
      content = DataManagerService.getItem(content, levels) ?? {};
    }

    for (const [key, value] of Object.entries(content)) {
      if (isObject(value)) {
        this.translationsGroups.push(new TranslationsGroup(key));
      } else {
        this.translations.push(new Translation(key, [value as string], true));
      }
    }

    this.originalTranslations = cloneDeep(this.translations);

    if (this.secondLanguage && this.secondLanguageJson) {
      this.appendSecondLanguage(this.secondLanguageJson, levels);
      this.originalTranslations = cloneDeep(this.translations);
    }
  }

  onOpenTranslationGroup(event: { groupName: string }) {
    const groupName = event.groupName;
    MenuToolbarComponent.prototype.closeSearch();
    this.languagesService.addLevel(groupName);
    const href = this.languagesService.getLevelsToHref();
    this.breadcrumbService.addBreadcrumbLevel(groupName, href);
    this.settings.openedLevels = this.languagesService.getLevels();
    this.settingsService.setSettings(this.settings);
  }

  goToBack() {
    MenuToolbarComponent.prototype.closeSearch();

    if (this.languagesService.isRootLevel()) {
      this.languagesService.clear();
      if (!this.settings.keepLanguagesEdit) {
        this.settings.openedLanguages = [];
          this.settings.lastEditedLanguages = [];
      }
      this.settings.openedLevels = [];
      this.settingsService.setSettings(this.settings);
      this.router.navigate(['/languages']);
    } else {
      this.languagesService.removeLastLevel();
      this.breadcrumbService.removeLastBreadcrumbLevel();
      this.settings.openedLevels = this.languagesService.getLevels();
      this.settingsService.setSettings(this.settings);
    }
  }

  onSwapLanguages() {
    if (this.shouldDisableSwap || !this.secondLanguage || !this.secondLanguageJson) {
      return;
    }

    const previousPrimaryLanguage = this.language;
    const previousPrimaryContent = this.languageJson;

    this.language = this.secondLanguage;
    this.languageJson = this.secondLanguageJson;
    this.secondLanguage = previousPrimaryLanguage;
    this.secondLanguageJson = previousPrimaryContent;
    this.languages = [this.language.code, this.secondLanguage.code];
    this.languagesService.setLanguages(this.languages);
    this.persistSelectedLanguages();
    this.getListGroupsAndTranslations(this.languageJson, this.languagesService.getLevels());
    this.updateRootBreadcrumb();
  }

  onConfirmSecondLanguage(event: { languageCode: string }) {
    if (this.shouldDisableSwap || !this.languageJson) {
      return;
    }

    if (!event.languageCode) {
      this.secondLanguage = undefined;
      this.secondLanguageJson = undefined;
      this.languages = [this.language.code];
      this.languagesService.setLanguages(this.languages);
      this.persistSelectedLanguages();
      this.getListGroupsAndTranslations(this.languageJson, this.languagesService.getLevels());
      this.updateRootBreadcrumb();
      return;
    }

    if (event.languageCode === this.language.code) {
      return;
    }

    this.loadSecondLanguage(event.languageCode);
  }

  private loadSecondLanguage(languageCode: string) {
    this.dataAccessor.openLanguage(languageCode).subscribe({
      next: (response) => {
        this.secondLanguage = new Language(languageCode);
        this.secondLanguageJson = response;
        this.languages = [this.language.code, this.secondLanguage.code];
        this.languagesService.setLanguages(this.languages);
        this.persistSelectedLanguages();
        this.levels = this.languagesService.getLevels();
        this.getListGroupsAndTranslations(this.languageJson, this.levels);
        this.updateRootBreadcrumb();
      },
      error: (error) => {
        this.snackBarService.open(this.translateService.instant('commons.toast.loadLanguage.fail'), undefined, { panelClass: 'app-notification-error' });
        console.error(`Error on open second language ${languageCode}`, error);
      }
    });
  }

  appendSecondLanguage(content: any, levels: string[]) {
    if (!this.secondLanguage) {
      return;
    }

    if (levels.length > 0) {
      content = DataManagerService.getItem(content, levels);
    }

    if (!isObject(content)) {
      content = DataManagerService.getOrCreateItem(this.secondLanguageJson, levels, true) ?? {};
    }

    const secondaryLanguageCode = this.secondLanguage.code;
    const levelPath = this.languagesService.getLevelsConcatened();
    this.translationsGroups.forEach((translationGroup) => {
      const requestKey = `${secondaryLanguageCode}:${levelPath ?? ''}:${translationGroup.key}`;
      if (!content[translationGroup.key] && !this.secondaryGroupsBeingCreated.has(requestKey)) {
        this.secondaryGroupsBeingCreated.add(requestKey);
        const groupContent = {};
        content[translationGroup.key] = groupContent;
        this.dataAccessor.createGroup(translationGroup.key, [secondaryLanguageCode], levelPath).subscribe({
          next: () => {
            this.secondaryGroupsBeingCreated.delete(requestKey);
            console.log(`Successfully add missing group ${translationGroup.key} in second language ${secondaryLanguageCode}`);
          },
          error: (error) => {
            this.secondaryGroupsBeingCreated.delete(requestKey);
            if (content[translationGroup.key] === groupContent) {
              delete content[translationGroup.key];
            }
            console.error(`Error on add missing group ${translationGroup.key} on second language ${secondaryLanguageCode}`, error);
          }
        });
      }
    });

    this.translations.forEach((translation) => {
      const value = content[translation.key];
      translation.values[1] = !isObject(value) && value !== undefined ? value as string : '';
      translation.resetSavedValues();
    });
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

  private getLanguageContent(languageCode: string): Record<string, any> | undefined {
    const content = languageCode === this.language.code
      ? this.languageJson
      : languageCode === this.secondLanguage?.code
        ? this.secondLanguageJson
        : undefined;

    return isObject(content) ? content : undefined;
  }

  shouldDisableSwapAction(): boolean {
    return !this.languagesService.isRootLevel();
  }

  private updateRootBreadcrumb() {
    this.breadcrumbService.updateBreadcrumbLabel(BreadcrumbService.ROOT_BREADCRUMB_LEVEL, this.getRootBreadcrumbLabel());
  }

  private persistSelectedLanguages() {
    this.settings.lastEditedLanguages = this.languagesService.getLanguages();
    this.settingsService.setSettings(this.settings);
  }

  private getRootBreadcrumbLabel(): string {
    return this.secondLanguage ? `${this.language.code} / ${this.secondLanguage.code}` : this.language.code;
  }

}
