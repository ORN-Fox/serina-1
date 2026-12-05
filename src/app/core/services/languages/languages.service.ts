import { Injectable, Optional, SkipSelf } from '@angular/core';
import { cloneDeep } from 'lodash';

import { BreadcrumbService } from '../breadcrumb/breadcrumb.service';

import { BreadcrumbLevel } from '@core/models/breadcrumb-level/breadcrumb-level.model';

@Injectable()
export class LanguagesService {

  private languages: string[];
  private levels: string[];

  constructor(@Optional() @SkipSelf() sharedService?: LanguagesService) {
    if (sharedService) {
      throw new Error('LanguagesService is already loaded');
    }
    this.clear();
  }

  // #region Language

  getLanguages(): string[] {
    return cloneDeep(this.languages);
  }

  addLanguages(codes: string[]) {
    if (this.languages.length == 0) {
      this.languages = codes;
    }
  }

  setLanguages(codes: string[]) {
    this.languages = cloneDeep(codes);
  }

  addLanguage(code: string) {
    if (code && this.languages.indexOf(code) == -1) {
      this.languages.push(code);
    }
  }

  // #region Level

  isRootLevel(): boolean {
    return this.levels.length == 1 && this.levels[0] == BreadcrumbService.ROOT_BREADCRUMB_LEVEL;
  }

  getLevels(): string[] {
    return cloneDeep(this.levels);
  }

  getLevelsConcatened(): string | null {
    const levels = cloneDeep(this.levels);
    levels.shift(); // Remove root level
    if (levels.length > 0) {
      return levels.join('/');
    }
    return null;
  }

  getLevelsToHref(): string {
    let href = BreadcrumbService.ROOT_BREADCRUMB_LEVEL;

    if (this.levels.length > 1) {
      const subLevels = cloneDeep(this.levels);
      subLevels.shift();
      href += `/${subLevels.join('/')}`;
    }

    return href;
  }

  addLevels(levels: string[]) {
    if (this.levels.length == 0) {
      this.levels = cloneDeep(levels);
    }
  }

  clearLevels() {
    this.levels = [];
  }

  getLastLevel(): string {
    return this.levels[this.levels.length - 1];
  }

  addLevel(level: string) {
    this.levels.push(level);
  }

  removeLastLevel() {
    this.levels.pop();
  }

  removeLevelAfterTargetLevel(breadcrumbLevel: BreadcrumbLevel) {
    if (!breadcrumbLevel?.href) {
      return;
    }

    const [path] = breadcrumbLevel.href.split(/[?#]/, 1);
    const parts = path.split('/').filter(Boolean);
    if (parts[0] !== BreadcrumbService.ROOT_BREADCRUMB_LEVEL.slice(1)) {
      return;
    }

    this.levels = [BreadcrumbService.ROOT_BREADCRUMB_LEVEL, ...parts.slice(1)];
  }

  clear() {
    this.languages = [];
    this.levels = [];
  }

}
