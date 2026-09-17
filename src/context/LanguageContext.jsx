import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { translations, SUPPORTED_LANGUAGES, DEFAULT_LANGUAGE } from '../i18n';
import { findCatalogTranslation, fixBrandTerms } from '../utils/translator';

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

  /**
   * Helper to localize product name, subtitle, and description
   */
  const localizeProduct = useCallback((product) => {
    if (!product) return product;
    if (!language || language === DEFAULT_LANGUAGE) return product;

    let careObj = product.careGuide;
    if (typeof careObj === 'string') {
      try { careObj = JSON.parse(careObj); } catch(e) {}
    }
    let transObj = product.translations;
    if (typeof transObj === 'string') {
      try { transObj = JSON.parse(transObj); } catch(e) {}
    }
    const trans = transObj?.[language] || careObj?.translations?.[language];

    const isValidText = (str) => {
      if (!str || typeof str !== 'string' || !str.trim()) return false;
      const upper = str.toUpperCase();
      if (
        upper.includes('QUERY LENGTH LIMIT') || 
        upper.includes('MYMEMORY WARNING') || 
        upper.includes('IS AN INVALID TARGET LANGUAGE')
      ) {
        return false;
      }
      return true;
    };

    // 1. Check database translation first (if valid and not identical to original English name)
    let cleanName = '';
    let cleanSubtitle = '';
    let cleanDesc = '';

    if (trans && isValidText(trans.name)) {
      const trimmedTrans = trans.name.trim();
      // If trans.name is not just the English name
      if (trimmedTrans.toLowerCase() !== String(product.name || '').trim().toLowerCase()) {
        cleanName = trimmedTrans;
      }
    }

    if (trans && isValidText(trans.subtitle)) {
      cleanSubtitle = trans.subtitle.trim();
    }

    if (trans && isValidText(trans.description)) {
      cleanDesc = trans.description.trim();
    }

    // 2. Fallback to catalog translation dictionary if cleanName is still empty
    if (!cleanName) {
      const catalogEntry = findCatalogTranslation(product.name, language) || findCatalogTranslation(product.slug, language);
      if (catalogEntry) {
        cleanName = catalogEntry.name || '';
        if (!cleanSubtitle && catalogEntry.subtitle) {
          cleanSubtitle = catalogEntry.subtitle;
        }
      }
    }

    if (!cleanName) {
      cleanName = product.name;
    }
    if (!cleanSubtitle) {
      cleanSubtitle = product.subtitle;
    }
    if (!cleanDesc) {
      cleanDesc = product.description;
    }

    return {
      ...product,
      name: fixBrandTerms(cleanName, language),
      subtitle: fixBrandTerms(cleanSubtitle, language),
      description: fixBrandTerms(cleanDesc, language),
    };
  }, [language]);

  const contextValue = useMemo(() => ({
    language,
    changeLanguage,
    t,
    languages: SUPPORTED_LANGUAGES,
    currentLanguageMeta,
    localizeProduct,
  }), [language, changeLanguage, t, currentLanguageMeta, localizeProduct]);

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
  const { t, language, changeLanguage, languages, currentLanguageMeta, localizeProduct } = useLanguage();
  return { t, language, changeLanguage, languages, currentLanguageMeta, localizeProduct };
};

export default LanguageContext;
