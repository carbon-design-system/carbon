/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

export const isEmptyDateValue = (date: unknown) =>
  date === '' || date === null || typeof date === 'undefined';

/**
 * Flatpickr locale keys that aren't the BCP 47 language tag for their
 * language, mapped to that tag.
 */
const flatpickrLocaleTags: Record<string, string> = {
  at: 'de-AT',
  default: 'en',
  gr: 'el',
  kz: 'kk',
  'sr-cyr': 'sr-Cyrl',
  uz_latn: 'uz-Latn',
  vn: 'vi',
  zh_tw: 'zh-TW',
};

/**
 * Returns a language tag that `Intl` can use for the `locale` prop, which is
 * a flatpickr locale key (such as `zh_tw`) or a flatpickr locale object.
 * Falls back to `en`, the locale flatpickr uses by default.
 */
export const getLocaleLanguageTag = (locale: unknown): string => {
  const key =
    typeof locale === 'object' && locale !== null
      ? (locale as { locale?: unknown }).locale
      : locale;

  if (typeof key !== 'string' || key === '') {
    return 'en';
  }

  const tag = flatpickrLocaleTags[key] ?? key;

  try {
    return Intl.getCanonicalLocales(tag)[0] ?? 'en';
  } catch {
    return 'en';
  }
};
