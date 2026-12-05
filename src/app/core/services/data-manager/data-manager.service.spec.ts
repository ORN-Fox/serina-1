import { TestBed } from '@angular/core/testing';
import { describe, beforeEach, it, expect } from 'vitest';

import { ItemType } from '../../enums/itemType.enum';
import { MutationAction } from '../../enums/mutationAction.enum';

import { Translation } from '../../models/translation/translation.model';

import { DataManagerService } from './data-manager.service';

describe('DataManagerService', () => {
  let service: DataManagerService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DataManagerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('findItem()', function () {

    describe('group', function () {
      it('"test" in list to contain group find', function () {
        let list = [{ key: 'alpha' }, { key: 'beta' }, { key: 'test' }, { key: 'omega' }]
        let result = DataManagerService.findItem(list, 'test', ItemType.Group)

        expect(result).toEqual(true)
        expect(result).not.toEqual(false)
      })

      it('"test" in list to not contain group find', function () {
        let list = [{ key: 'alpha' }, { key: 'beta' }, { key: 'gamma' }, { key: 'omega' }]
        let result = DataManagerService.findItem(list, 'test', ItemType.Group)

        expect(result).toEqual(false)
        expect(result).not.toEqual(true)
      })

      it('"test" in list to contain group find and type is invalid', function () {
        let list = ['alpha', 'beta', 'test', 'gamma', 'omega']
        let result = DataManagerService.findItem(list, 'test', -1);

        expect(result).toEqual(true)
        expect(result).not.toEqual(false)
      })
    })

    describe('translation', function () {
      it('"welcomme" in list to contain translation find and save', function () {
        let list = [{ key: 'bye', value: 'Good bye', save: true}, { key: 'welcome', value: 'Welcome', save: true }]
        let result = DataManagerService.findItem(list, 'welcome', ItemType.Translation)

        expect(result).toEqual(true)
        expect(result).not.toEqual(false)
      })

      it('"welcomme" in list to contain translation find and not save', function () {
        let list = [{ key: 'bye', value: 'Good bye', save: true}, { key: 'welcome', value: 'Welcome', save: false }]
        let result = DataManagerService.findItem(list, 'welcome', ItemType.Translation)

        expect(result).toEqual(false)
        expect(result).not.toEqual(true)
      })

      it('"welcome" in list to not contain translation find', function () {
        let list = [{ key: 'bye', value: 'Good bye', save: true}, { key: 'hello', value: 'Hello', save: true }]
        let result = DataManagerService.findItem(list, 'welcome', ItemType.Translation)

        expect(result).toEqual(false)
        expect(result).not.toEqual(true)
      })

      it('"welcome" in list to contain translation find and type is invalid', function () {
        let list = [{ key: 'bye', value: 'Good bye', save: true}, { key: 'hello', value: 'Hello', save: true }]
        let result = DataManagerService.findItem(list, 'welcome', -1)

        expect(result).toEqual(false)
        expect(result).not.toEqual(true)
      })
    })
  })

  describe('removeItem()', function () {
    let list = ['fr', 'en', 'es', 'it', 'ca']

    it('should remove item = "it"', function () {
      let listResult = DataManagerService.removeItem(list, 'it')

      expect(listResult).toEqual(['fr', 'en', 'es', 'ca'])
      expect(listResult).not.toEqual(list)
    })

    it('should remove item = null', function () {
      let listResult = DataManagerService.removeItem(list, null)

      expect(listResult).toEqual(list)
      expect(listResult).not.toEqual(['fr', 'en', 'es'])
    })
  });

  describe('getItem()', () => {
    it('returns undefined when a cached nested level is missing', () => {
      expect(DataManagerService.getItem({ account: {} }, ['/language', 'missing', 'profile'])).toBeUndefined();
    });

    it('returns the requested nested object and creates missing levels on demand', () => {
      const content: Record<string, any> = { account: { profile: { name: 'Name' } } };

      expect(DataManagerService.getItem(content, ['/language', 'account', 'profile'])).toBe(content['account'].profile);

      const created = DataManagerService.getOrCreateItem(content, ['/language', 'account', 'settings'], true);
      expect(created).toEqual({});
      expect(content['account'].settings).toBe(created);
      expect(DataManagerService.getOrCreateItem(content, ['/language', 'missing'], false)).toBeUndefined();
    });
  });

  describe('applyTranslationChange()', () => {
    it('applies create, rename, and delete changes to a nested language cache', () => {
      const content: Record<string, any> = { account: { oldKey: 'Old' } };
      const translation = new Translation('newKey', ['New', 'Nouveau'], true);

      DataManagerService.applyTranslationChange(content, ['/language', 'account'], MutationAction.Create, translation, 0);
      expect(content['account'].newKey).toBe('New');

      DataManagerService.applyTranslationChange(content, ['/language', 'account'], MutationAction.Update, translation, 1, 'oldKey');
      expect(content['account'].oldKey).toBeUndefined();
      expect(content['account'].newKey).toBe('Nouveau');

      DataManagerService.applyTranslationChange(content, ['/language', 'account'], MutationAction.Delete, translation, 0);
      expect(content['account'].newKey).toBeUndefined();
    });
  });

  describe('applyGroupChange()', () => {
    it('applies create, rename, and delete changes while preserving nested data', () => {
      const details = { title: 'Title' };
      const content: Record<string, any> = { account: { profile: details } };

      DataManagerService.applyGroupChange(content, ['/language', 'account'], MutationAction.Create, 'settings');
      expect(content['account'].settings).toEqual({});

      DataManagerService.applyGroupChange(content, ['/language', 'account'], MutationAction.Update, 'user', 'profile');
      expect(content['account'].profile).toBeUndefined();
      expect(content['account'].user).toBe(details);

      DataManagerService.applyGroupChange(content, ['/language', 'account'], MutationAction.Delete, 'user');
      expect(content['account'].user).toBeUndefined();
    });
  });

});
