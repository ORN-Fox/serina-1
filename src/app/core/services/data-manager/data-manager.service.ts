import { Injectable } from '@angular/core';
import { isObject } from 'lodash';

import { ItemType } from '@core/enums/itemType.enum';
import { MutationAction } from '@core/enums/mutationAction.enum';

import type { Translation } from '@core/models/translation/translation.model';

import { BreadcrumbService } from '../breadcrumb/breadcrumb.service';

@Injectable({
  providedIn: 'root'
})
export class DataManagerService {

  constructor() { }

  public static findItem(list: any, item: any, type: number): boolean {
    let itemFind = false;
    list.forEach((element: any) => {
      switch (type) {
        case ItemType.Group:
          if (element.key === item) {
            itemFind = true;
          }
          break
        case ItemType.Translation:
          if (element.key === item && element.save) {
            itemFind = true;
          }
          break
        default:
          if (element === item) {
            itemFind = true;
          }
      }
    })
    return itemFind;
  }

  public static getItem(list: any, levels: string[]): Record<string, any> | undefined {
    return DataManagerService.getOrCreateItem(list, levels);
  }

  public static getOrCreateItem(list: any, levels: string[], createMissingLevels: boolean = false): Record<string, any> | undefined {
    if (!isObject(list)) {
      return undefined;
    }

    let content: Record<string, any> = list;
    const subLevels = levels[0] === BreadcrumbService.ROOT_BREADCRUMB_LEVEL ? levels.slice(1) : levels;

    for (const level of subLevels) {
      if (!isObject(content[level])) {
        if (createMissingLevels) {
          content[level] = this.createGroup();
        }
        return undefined;
      }
      content = content[level];
    }

    return content;
  }

  private static createGroup(): Object {
    return {};
  }

  private static isSameKey(firstKey: string, secondKey: string): boolean {
    return firstKey === secondKey;
  }

  public static applyTranslationChange(
    languageContent: Record<string, any>,
    levels: string[],
    action: MutationAction,
    translation: Translation,
    valueIndex: number,
    previousKey?: string
  ) {
    const content = DataManagerService.getOrCreateItem(languageContent, levels, action === MutationAction.Create);
    if (!content) {
      return;
    }

    if (action === MutationAction.Delete) {
      delete content[translation.key];
      return;
    }

    if (action === MutationAction.Update && previousKey && !this.isSameKey(previousKey, translation.key)) {
      delete content[previousKey];
    }
    content[translation.key] = translation.values[valueIndex] ?? '';
  }

  public static applyGroupChange(
    languageContent: Record<string, any>,
    levels: string[],
    action: MutationAction,
    groupName: string,
    originalGroupName?: string
  ) {
    const content = DataManagerService.getOrCreateItem(languageContent, levels, action === MutationAction.Create);
    if (!content) {
      return;
    }

    if (action === MutationAction.Create) {
      content[groupName] = this.createGroup();
    } else if (action === MutationAction.Delete) {
      delete content[groupName];
    } else if (action === MutationAction.Update && originalGroupName && !this.isSameKey(originalGroupName, groupName)) {
      if (Object.prototype.hasOwnProperty.call(content, originalGroupName)) {
        content[groupName] = content[originalGroupName];
        delete content[originalGroupName];
      }
    }
  }

  public static removeItem(list: any, item: any): any {
    return list.filter((element: any) => element !== item);
  }

}
