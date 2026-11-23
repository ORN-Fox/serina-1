import { describe, it, expect } from 'vitest';

import { Settings } from "./settings.model";

describe('Settings', () => {
  it('should create an instance', () => {
    expect(new Settings()).toBeTruthy();
  });
});
