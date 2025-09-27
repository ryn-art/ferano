import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Static imports for translations
import enTranslations from '../translations/en.json';
import afTranslations from '../translations/af.json';
import zuTranslations from '../translations/zu.json';
import xhTranslations from '../translations/xh.json';

export type SupportedLanguage = 'en' | 'af' | 'zu' | 'xh';

export interface LanguageContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export interface LanguageProviderProps {
  children: ReactNode;
}

// Translation map for quick lookup
const translationMap = {
  'en': enTranslations,
  'af': afTranslations,
  'zu': zuTranslations,
  'xh': xhTranslations
};

// Get initial language synchronously
const getInitialLanguage = (): SupportedLanguage => {
  try {
    const saved = localStorage.getItem('preferredLanguage') as SupportedLanguage;
    return (saved && translationMap[saved]) ? saved : 'en';
  } catch {
    return 'en';
  }
};

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  // Initialize synchronously with actual translations
  const [language, setLanguageState] = useState<SupportedLanguage>(getInitialLanguage);
  const [translations, setTranslations] = useState<Record<string, any>>(() => {
    const initialLang = getInitialLanguage();
    return translationMap[initialLang] || enTranslations;
  });

  // Update translations when language changes
  useEffect(() => {
    const selectedTranslations = translationMap[language] || enTranslations;
    setTranslations(selectedTranslations);
  }, [language]);

  const setLanguage = (lang: SupportedLanguage) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('preferredLanguage', lang);
    } catch {
      // Handle localStorage errors gracefully
    }
  };

  // Enhanced translation function with English fallback
  const t = (key: string): string => {
    const keys = key.split('.');
    let value = translations;

    // Try to find in current language
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        // Fallback to English if not in current language
        let fallbackValue: any = enTranslations;
        const fallbackKeys = key.split('.');
        
        for (const fk of fallbackKeys) {
          if (fallbackValue && typeof fallbackValue === 'object' && fk in fallbackValue) {
            fallbackValue = fallbackValue[fk];
          } else {
            console.warn(`Translation key not found: ${key}`);
            return key;
          }
        }
        
        return typeof fallbackValue === 'string' ? fallbackValue : key;
      }
    }

    return typeof value === 'string' ? value : key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export const getLanguageName = (code: SupportedLanguage): string => {
  const names = {
    en: 'English',
    af: 'Afrikaans',
    zu: 'isiZulu',
    xh: 'isiXhosa'
  };
  return names[code];
};