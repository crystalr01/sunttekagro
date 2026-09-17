/**
 * Free Auto-Translation Utility for Products
 * Translates English text to Marathi (mr), Hindi (hi), and Kannada (kn)
 * Handles character chunking to never exceed the 500-char API limit.
 */

const translateSingleChunk = async (text, targetLang) => {
  if (!text || !text.trim()) return '';
  const trimmed = text.trim();

  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(trimmed)}&langpair=en|${targetLang}`;
    const res = await fetch(url);
    const data = await res.json();
    const trans = data?.responseData?.translatedText;
    if (trans && typeof trans === 'string') {
      const upper = trans.toUpperCase();
      if (
        !upper.includes('MYMEMORY WARNING') &&
        !upper.includes('QUERY LENGTH LIMIT') &&
        !upper.includes('IS AN INVALID TARGET LANGUAGE')
      ) {
        return trans;
      }
    }
  } catch (err) {
    console.warn(`Translation chunk to ${targetLang} failed:`, err);
  }
  return trimmed;
};

export const translateText = async (text, targetLang) => {
  if (!text || !text.trim()) return '';
  const trimmed = text.trim();

  // If text fits in 450 chars, translate directly
  if (trimmed.length <= 450) {
    return await translateSingleChunk(trimmed, targetLang);
  }

  // Split long text by newlines or sentences so we don't exceed 450 chars per chunk
  const paragraphs = trimmed.split('\n');
  const translatedParagraphs = [];

  for (const para of paragraphs) {
    if (!para.trim()) {
      translatedParagraphs.push('');
      continue;
    }
    if (para.length <= 450) {
      const t = await translateSingleChunk(para, targetLang);
      translatedParagraphs.push(t);
    } else {
      // Split by sentence (periods, questions, exclamations)
      const sentences = para.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [para];
      let currentChunk = '';
      const chunkResults = [];

      for (const sentence of sentences) {
        if ((currentChunk + sentence).length <= 450) {
          currentChunk += sentence;
        } else {
          if (currentChunk.trim()) {
            chunkResults.push(await translateSingleChunk(currentChunk, targetLang));
          }
          currentChunk = sentence;
        }
      }
      if (currentChunk.trim()) {
        chunkResults.push(await translateSingleChunk(currentChunk, targetLang));
      }
      translatedParagraphs.push(chunkResults.join(' '));
    }
  }

  return translatedParagraphs.join('\n');
};

const fixBrandTerms = (text, lang) => {
  if (!text || typeof text !== 'string') return text;
  let fixed = text;

  if (lang === 'mr' || lang === 'hi') {
    fixed = fixed
      .replace(/ग्रीन\s+मिल/gi, 'ग्रीनो मिल')
      .replace(/ग्रीन\s+मील/gi, 'ग्रीनो मिल')
      .replace(/ग्रीनो\s+मील/gi, 'ग्रीनो मिल')
      .replace(/ग्रिन\s+मिल/gi, 'ग्रीनो मिल');
  } else if (lang === 'kn') {
    fixed = fixed
      .replace(/ಗ್ರೀನ್\s+ಮಿಲ್/gi, 'ಗ್ರೀನೋ ಮಿಲ್')
      .replace(/ಗ್ರೀನ್\s+ಮೀಲ್/gi, 'ಗ್ರೀನೋ ಮಿಲ್')
      .replace(/ಗ್ರೀನೋ\s+ಮೀಲ್/gi, 'ಗ್ರೀನೋ ಮಿಲ್');
  }

  return fixed;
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
      name: fixBrandTerms(transName || name, target.code),
      subtitle: fixBrandTerms(transSubtitle || subtitle, target.code),
      description: fixBrandTerms(transDesc || description, target.code)
    };
  }

  return translations;
};

