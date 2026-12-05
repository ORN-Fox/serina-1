import { describe, it, expect } from 'vitest';

import { Translation } from "./translation.model";

describe('Translation', () => {
  it('should create an instance', () => {
    expect(new Translation('hello', ['hello'])).toBeTruthy();
  });

  it('keeps a translation modified until every edited value is restored', () => {
    const translation = new Translation('greeting', ['Hello', 'Bonjour'], true);

    translation.values[0] = 'Hi';
    translation.handleValueUpdate(0, translation.values[0]);
    translation.values[1] = 'Salut';
    translation.handleValueUpdate(1, translation.values[1]);
    translation.values[0] = 'Hello';
    translation.handleValueUpdate(0, translation.values[0]);

    expect(translation.modified).toBe(true);

    translation.values[1] = 'Bonjour';
    translation.handleValueUpdate(1, translation.values[1]);
    expect(translation.modified).toBe(false);
  });

  it('requires a primary value but allows the secondary value to be empty', () => {
    const translation = new Translation('greeting', ['Hello'], false);

    expect(translation.isValid()).toBe(true);
    expect(translation.shouldDisableSaveAction()).toBe(false);

    translation.values[1] = '';
    expect(translation.isValid()).toBe(true);

    translation.values[0] = '';
    expect(translation.isValid()).toBe(false);
    expect(translation.shouldDisableSaveAction()).toBe(true);
  });

  it('uses newly loaded language values as the unmodified baseline', () => {
    const translation = new Translation('greeting', ['Hello'], true);
    translation.values[1] = 'Bonjour';
    translation.resetSavedValues();

    translation.values[1] = 'Salut';
    translation.handleValueUpdate(1, translation.values[1]);
    expect(translation.modified).toBe(true);

    translation.values[1] = 'Bonjour';
    translation.handleValueUpdate(1, translation.values[1]);
    expect(translation.modified).toBe(false);
  });
});
