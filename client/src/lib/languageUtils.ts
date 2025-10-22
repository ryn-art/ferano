import type { SupportedLanguage } from '@/contexts/LanguageContext';

export const getLanguageName = (code: SupportedLanguage): string => {
  const names = {
    en: 'English',
    af: 'Afrikaans',
    zu: 'isiZulu',
    xh: 'isiXhosa'
  };
  return names[code];
};
