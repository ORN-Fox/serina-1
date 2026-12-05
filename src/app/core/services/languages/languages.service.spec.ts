import { TestBed } from '@angular/core/testing';
import { describe, beforeEach, it, expect } from 'vitest';

import { BreadcrumbLevel } from '@core/models/breadcrumb-level/breadcrumb-level.model';

import { LanguagesService } from './languages.service';

describe('LanguagesService', () => {
  let service: LanguagesService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        LanguagesService
      ]
    });
    service = TestBed.inject(LanguagesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('does not mutate the active levels when building the API path', () => {
    service.addLevel('/language');
    service.addLevel('account');

    expect(service.getLevelsConcatened()).toBe('account');
    expect(service.getLevels()).toEqual(['/language', 'account']);
  });

  it('formats nested levels using the separator expected by the API', () => {
    service.addLevels(['/language', 'account', 'profile']);

    expect(service.getLevelsConcatened()).toBe('account/profile');
  });

  it('truncates to the selected breadcrumb path, including the root', () => {
    service.addLevels(['/language', 'account', 'profile', 'security']);

    service.removeLevelAfterTargetLevel(new BreadcrumbLevel('account', '/language/account'));
    expect(service.getLevels()).toEqual(['/language', 'account']);

    service.removeLevelAfterTargetLevel(new BreadcrumbLevel('en-US', '/language'));
    expect(service.getLevels()).toEqual(['/language']);
  });

  it('ignores breadcrumb paths outside the translation route', () => {
    service.addLevels(['/language', 'account']);

    service.removeLevelAfterTargetLevel(new BreadcrumbLevel('Languages', '/languages'));

    expect(service.getLevels()).toEqual(['/language', 'account']);
  });

  it('clears only the active level path', () => {
    service.setLanguages(['en-US']);
    service.addLevels(['/language', 'account']);

    service.clearLevels();

    expect(service.getLevels()).toEqual([]);
    expect(service.getLanguages()).toEqual(['en-US']);
  });
  
  describe('Secondary language', () => {
    it('replaces the active language pair without exposing its internal array', () => {
      const languages = ['en-US', 'fr-FR'];
      service.setLanguages(languages);
      languages.reverse();

      expect(service.getLanguages()).toEqual(['en-US', 'fr-FR']);
    });
  });
});
