/**
 * Free Auto-Translation Utility for Products
 * Translates English text to Marathi (mr), Hindi (hi), and Kannada (kn)
 */

export const translateText = async (text, targetLang) => {
  if (!text || !text.trim()) return '';
  const trimmed = text.trim();

  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(trimmed)}&langpair=en|${targetLang}`;
    const res = await fetch(url);
    const data = await res.json();
    if (data?.responseData?.translatedText && !data.responseData.translatedText.startsWith('MYMEMORY WARNING')) {
      return data.responseData.translatedText;
    }
  } catch (err) {
    console.warn(`Translation to ${targetLang} failed:`, err);
  }
  return trimmed;
};

/**
 * Automatically translates product name, subtitle, and description into Marathi, Hindi, and Kannada.
 */
export const autoTranslateProduct = async (productData) => {
  const { name = '', subtitle = '', description = '' } = productData;
  const targets = [
    { code: 'mr', label: 'मराठी' },
    { code: 'hi', label: 'हिंदी' },
    { code: 'kn', label: 'ಕನ್ನಡ' }
  ];

  const translations = {};

  for (const target of targets) {
    const [transName, transSubtitle, transDesc] = await Promise.all([
      name ? translateText(name, target.code) : Promise.resolve(''),
      subtitle ? translateText(subtitle, target.code) : Promise.resolve(''),
      description ? translateText(description, target.code) : Promise.resolve('')
    ]);

    translations[target.code] = {
      name: transName || name,
      subtitle: transSubtitle || subtitle,
      description: transDesc || description
    };
  }

  return translations;
};
