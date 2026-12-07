import { afterEach, describe, expect, it } from 'vitest';
import { localeCode, normalizeLanguage, setLanguage, useI18n } from './i18n';

afterEach(() => {
  setLanguage('tr');
});

describe('application translations', () => {
  it('uses Turkish by default and English when selected', () => {
    const { t } = useI18n();

    expect(t('Recurring transactions')).toBe('Tekrarlanan işlemler');
    setLanguage('en');
    expect(t('Recurring transactions')).toBe('Recurring transactions');
  });

  it('interpolates values after translating the message', () => {
    const { t } = useI18n();

    expect(t('Showing {count} records', { count: 3 })).toBe('3 kayıt gösteriliyor');
    expect(t('{count} subscriptions', { count: 0 })).toBe('0 tanımlı');
    setLanguage('en');
    expect(t('Showing {count} records', { count: 3 })).toBe('Showing 3 records');
    expect(t('{count} subscriptions', { count: 0 })).toBe('0 subscriptions');
  });

  it('maps persisted locale values to the supported language and locale', () => {
    expect(normalizeLanguage('en-US')).toBe('en');
    expect(normalizeLanguage('en-GB')).toBe('en');
    expect(normalizeLanguage('tr-TR')).toBe('tr');
    expect(normalizeLanguage('unsupported')).toBe('tr');
    expect(localeCode('en')).toBe('en-US');
    expect(localeCode('tr')).toBe('tr-TR');
  });
});
