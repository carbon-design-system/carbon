/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { getLocaleLanguageTag } from './utils';

describe('getLocaleLanguageTag', () => {
  it('maps flatpickr keys that are not language tags', () => {
    expect(getLocaleLanguageTag('zh_tw')).toBe('zh-TW');
    expect(getLocaleLanguageTag('uz_latn')).toBe('uz-Latn');
    expect(getLocaleLanguageTag('sr-cyr')).toBe('sr-Cyrl');
    expect(getLocaleLanguageTag('at')).toBe('de-AT');
    expect(getLocaleLanguageTag('gr')).toBe('el');
    expect(getLocaleLanguageTag('kz')).toBe('kk');
    expect(getLocaleLanguageTag('vn')).toBe('vi');
    expect(getLocaleLanguageTag('default')).toBe('en');
  });

  it('keeps flatpickr keys that are already language tags', () => {
    expect(getLocaleLanguageTag('en')).toBe('en');
    expect(getLocaleLanguageTag('ja')).toBe('ja');
    expect(getLocaleLanguageTag('ar-dz')).toBe('ar-DZ');
  });

  it('uses the `locale` key of a locale object', () => {
    expect(getLocaleLanguageTag({ locale: 'ja' })).toBe('ja');
    expect(getLocaleLanguageTag({ locale: 'zh_tw' })).toBe('zh-TW');
    expect(getLocaleLanguageTag({ firstDayOfWeek: 1 })).toBe('en');
  });

  it('falls back to `en` for missing or invalid values', () => {
    expect(getLocaleLanguageTag(undefined)).toBe('en');
    expect(getLocaleLanguageTag(null)).toBe('en');
    expect(getLocaleLanguageTag('')).toBe('en');
    expect(getLocaleLanguageTag('not a tag')).toBe('en');
  });

  it('returns tags that Intl.DateTimeFormat accepts', () => {
    for (const key of ['zh_tw', 'uz_latn', 'sr-cyr', 'kz']) {
      expect(
        () => new Intl.DateTimeFormat(getLocaleLanguageTag(key))
      ).not.toThrow();
    }
  });
});
