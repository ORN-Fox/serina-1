import { TranslationsGroup } from "./translations-group.model";
import { describe, it, expect } from 'vitest';

describe('TranslationsGroup', () => {
  it('should create an instance', () => {
    expect(new TranslationsGroup('group1')).toBeTruthy();
  });
});
