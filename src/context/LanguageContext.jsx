import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { translations, SUPPORTED_LANGUAGES, DEFAULT_LANGUAGE } from '../i18n';

const LanguageContext = createContext(null);

const STORAGE_KEY = 'sunttek_language';

export const LanguageProvider = ({ children }) => {
  const [language, setLanguageState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && translations[saved]) {
        return saved;
      }
    } catch {
      // Fallback
    }
    return DEFAULT_LANGUAGE;
  });

  const changeLanguage = useCallback((newLang) => {
    if (translations[newLang]) {
      setLanguageState(newLang);
      try {
        localStorage.setItem(STORAGE_KEY, newLang);
      } catch {
        // Ignored
      }
      try {
        document.documentElement.lang = newLang;
      } catch {
        // Ignored
      }
      // Broadcast event in case other listeners want to react
      window.dispatchEvent(new CustomEvent('language_changed', { detail: newLang }));
    }
  }, []);

  useEffect(() => {
    try {
      document.documentElement.lang = language;
    } catch {
      // Ignored
    }
  }, [language]);

  /**
   * Translate a nested key path with optional fallback and interpolation parameters.
   * Usage:
   *   t('common.save')
   *   t('common.save', 'Save')
   *   t('cart.freeShippingAway', { amount: 100 })
   *   t('cart.freeShippingAway', 'Add ₹{amount} more', { amount: 100 })
   */
  const t = useCallback((path, fallbackOrParams, maybeParams) => {
    let fallback = '';
    let params = null;

    if (typeof fallbackOrParams === 'string') {
      fallback = fallbackOrParams;
      params = maybeParams && typeof maybeParams === 'object' ? maybeParams : null;
    } else if (fallbackOrParams && typeof fallbackOrParams === 'object') {
      params = fallbackOrParams;
      fallback = typeof maybeParams === 'string' ? maybeParams : '';
    }

    const resolvePath = (obj, p) => {
      if (!obj || typeof obj !== 'object') return undefined;
      const keys = p.split('.');
      let current = obj;
      for (const k of keys) {
        if (current == null || typeof current !== 'object') return undefined;
        current = current[k];
      }
      return typeof current === 'string' ? current : undefined;
    };

    // 1. Try selected language
    let result = resolvePath(translations[language], path);

    // 2. Fallback to English
    if (result === undefined && language !== DEFAULT_LANGUAGE) {
      result = resolvePath(translations[DEFAULT_LANGUAGE], path);
    }

    // 3. Fallback to provided fallback string or key name
    if (result === undefined) {
      result = fallback || path.split('.').pop();
    }

    // 4. Interpolate {paramName}
    if (params && typeof result === 'string') {
      Object.entries(params).forEach(([key, val]) => {
        result = result.replace(new RegExp(`\\{${key}\\}`, 'g'), String(val));
      });
    }

    return result;
  }, [language]);

  const currentLanguageMeta = useMemo(() => {
    return SUPPORTED_LANGUAGES.find(l => l.code === language) || SUPPORTED_LANGUAGES[0];
  }, [language]);

  const contextValue = useMemo(() => ({
    language,
    changeLanguage,
    t,
    languages: SUPPORTED_LANGUAGES,
    currentLanguageMeta,
  }), [language, changeLanguage, t, currentLanguageMeta]);

  return (
    <LanguageContext.Provider value={contextValue}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

// Convenient alias
export const useTranslation = () => {
  const { t, language, changeLanguage, languages, currentLanguageMeta } = useLanguage();
  return { t, language, changeLanguage, languages, currentLanguageMeta };
};

export default LanguageContext;
