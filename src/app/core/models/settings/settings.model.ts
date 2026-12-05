import { Language } from "../language/language.model";

export enum SettingLanguageDisplayFormat {
  Card = 'card',
  List = 'list'
}

export enum SettingAppLanguage {
  EnUS = 'en-US',
  EsES = 'es-ES',
  FrFR = 'fr-FR'
}

export enum SettingAppTheme {
  DeeppurpleAmber = 'deeppurple-amber',
  IndigoPink = 'indigo-pink',
  PinkBluegrey = 'pink-bluegrey',
  PurpleGreen = 'purple-green'
}

export class Settings {

  customTranslationsPathEnabled: boolean;
  customTranslationsPath: string | null;
  enableSortAscJson: boolean;
  keepLanguagesEdit: boolean;
  locale: string;
  theme: string;
  selectedDisplayFormat: string;
  openedLanguages: string[];
  openedLevels: string[];
  lastEditedLanguages: string[];

  constructor(
    customTranslationsPathEnabled: boolean = false,
    customTranslationsPath: string | null = null,
    enableSortAscJson: boolean = true,
    keepLanguagesEdit: boolean = false,
    locale: string = SettingAppLanguage.EnUS,
    theme: string = SettingAppTheme.PurpleGreen,
    selectedDisplayFormat: string = SettingLanguageDisplayFormat.Card,
    openedLanguages: string[] = [],
    openedLevels: string[] = [],
    lastEditedLanguages: string[] = []
  ) {
    this.customTranslationsPathEnabled = customTranslationsPathEnabled;
    this.customTranslationsPath = customTranslationsPath;
    this.enableSortAscJson = enableSortAscJson;
    this.keepLanguagesEdit = keepLanguagesEdit;
    this.locale = locale;
    this.theme = theme;
    this.selectedDisplayFormat = selectedDisplayFormat;
    this.openedLanguages = openedLanguages;
    this.openedLevels = openedLevels;
    this.lastEditedLanguages = lastEditedLanguages;
  }

  // Language display format related

  shouldDisplayLanguageInCardFormat(): boolean {
    return this.selectedDisplayFormat == SettingLanguageDisplayFormat.Card;
  }

  shouldDisplayLanguageInListFormat(): boolean {
    return this.selectedDisplayFormat == SettingLanguageDisplayFormat.List;
  }

  // Others related

  static getAppLanguages(): Language[] {
    return [
      new Language('es-ES', 0),
      new Language('en-US', 0),
      new Language('fr-FR', 0)
    ];
  }

}