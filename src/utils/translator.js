/**
 * Free Auto-Translation Utility for Products
 * Translates English text to Marathi (mr), Hindi (hi), and Kannada (kn)
 * Uses Google Translate gtx engine as primary (unlimited quota, fast, high accuracy)
 * with automatic fallback to MyMemory and built-in dictionary.
 */

// 1. Google Translate GTX (Unlimited free public endpoint)
const translateWithGoogleGtx = async (text, targetLang) => {
  if (!text || !text.trim()) return '';
  const trimmed = text.trim();
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${targetLang}&dt=t&q=${encodeURIComponent(trimmed)}`;
  
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Google translate returned status ${res.status}`);
  }
  const data = await res.json();
  if (Array.isArray(data?.[0])) {
    const combined = data[0].map(item => item?.[0] || '').join('');
    if (combined && typeof combined === 'string' && combined.trim()) {
      return combined.trim();
    }
  }
  throw new Error('Invalid response structure from Google Translate');
};

// 2. MyMemory fallback (for redundancy)
const translateWithMyMemory = async (text, targetLang) => {
  if (!text || !text.trim()) return '';
  const trimmed = text.trim();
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
      return trans.trim();
    }
  }
  throw new Error('MyMemory quota exceeded or invalid response');
};

const translateSingleChunk = async (text, targetLang) => {
  if (!text || !text.trim()) return '';
  const trimmed = text.trim();

  // 1. Try Google Translate gtx (Primary, unlimited quota, highly accurate)
  try {
    const result = await translateWithGoogleGtx(trimmed, targetLang);
    if (result && result.trim() && result.trim().toLowerCase() !== trimmed.toLowerCase()) {
      return result;
    }
  } catch (err) {
    console.warn(`[GTX] Translation to ${targetLang} fallback:`, err.message);
  }

  // 2. Fallback to MyMemory
  try {
    const result = await translateWithMyMemory(trimmed, targetLang);
    if (result) return result;
  } catch (err) {
    console.warn(`[MyMemory] Translation to ${targetLang} failed:`, err.message);
  }

  return trimmed;
};

export const translateText = async (text, targetLang) => {
  if (!text || !text.trim()) return '';
  const trimmed = text.trim();

  // For texts under 400 chars, translate directly
  if (trimmed.length <= 400) {
    return await translateSingleChunk(trimmed, targetLang);
  }

  // Split long text by paragraphs or sentences
  const paragraphs = trimmed.split('\n');
  const translatedParagraphs = [];

  for (const para of paragraphs) {
    if (!para.trim()) {
      translatedParagraphs.push('');
      continue;
    }
    if (para.length <= 400) {
      const t = await translateSingleChunk(para, targetLang);
      translatedParagraphs.push(t);
    } else {
      const sentences = para.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [para];
      let currentChunk = '';
      const chunkResults = [];

      for (const sentence of sentences) {
        if ((currentChunk + sentence).length <= 400) {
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

export const fixBrandTerms = (text, lang) => {
  if (!text || typeof text !== 'string') return text;
  let fixed = text;

  if (lang === 'mr' || lang === 'hi') {
    fixed = fixed
      .replace(/ग्रीन\s+मिल/gi, 'ग्रीनो मिल')
      .replace(/ग्रीन\s+मील/gi, 'ग्रीनो मिल')
      .replace(/ग्रीनो\s+मील\s+गार्डन/gi, 'ग्रीनो मिल गार्डन')
      .replace(/ग्रीनो\s+मील/gi, 'ग्रीनो मिल')
      .replace(/ग्रिन\s+मिल/gi, 'ग्रीनो मिल')
      .replace(/कमाल\s+रूट/gi, 'मॅक्स रूट')
      .replace(/अधिकतम\s+रूट/gi, 'मैक्स रूट');
  } else if (lang === 'kn') {
    fixed = fixed
      .replace(/ಗ್ರೀನ್\s+ಮಿಲ್/gi, 'ಗ್ರೀನೋ ಮಿಲ್')
      .replace(/ಗ್ರೀನ್\s+ಮೀಲ್/gi, 'ಗ್ರೀನೋ ಮಿಲ್')
      .replace(/ಗ್ರೀನೋ\s+ಮೀಲ್\s+ಗಾರ್ಡನ್/gi, 'ಗ್ರೀನೋ ಮಿಲ್ ಗಾರ್ಡನ್')
      .replace(/ಗ್ರೀನ್ನೋ\s+ಮೀಲ್\s+ಗಾರ್ಡನ್/gi, 'ಗ್ರೀನೋ ಮಿಲ್ ಗಾರ್ಡನ್')
      .replace(/ಗ್ರೀನೋ\s+ಮೀಲ್/gi, 'ಗ್ರೀನ್ನೋ ಮೀಲ್')
      .replace(/ಗರಿಷ್ಠ\s+ರೂಟ್/gi, 'ಮ್ಯಾಕ್ಸ್ ರೂಟ್');
  }

  return fixed;
};

export const PRODUCT_CATALOG_TRANSLATIONS = {
  'greeno fast': {
    mr: { name: 'ग्रीनो फास्ट', subtitle: 'जलद वाढ आणि सूक्ष्म पोषक घटकांसाठी सेंद्रिय खत' },
    hi: { name: 'ग्रीनो फास्ट', subtitle: 'तेज विकास और सूक्ष्म पोषक तत्वों के लिए जैविक उर्वरक' },
    kn: { name: 'ಗ್ರೀನೋ ಫಾಸ್ಟ್', subtitle: 'ವೇಗದ ಬೆಳವಣಿಗೆ ಮತ್ತು ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶಗಳಿಗಾಗಿ ಜೈವಿಕ ಗೊಬ್ಬರ' }
  },
  'greeno meall garden': {
    mr: { name: 'ग्रीनो मिल गार्डन', subtitle: 'बागकाम आणि घरगुती रोपांसाठी सेंद्रिय खत' },
    hi: { name: 'ग्रीनो मिल गार्डन', subtitle: 'बागवानी और घरेलू पौधों के लिए जैविक खाद' },
    kn: { name: 'ಗ್ರೀನೋ ಮಿಲ್ ಗಾರ್ಡನ್', subtitle: 'ತೋಟಗಾರಿಕೆ ಮತ್ತು ಮನೆ ಗಿಡಗಳಿಗೆ ಸಾವಯವ ಗೊಬ್ಬರ' }
  },
  'greeno meall': {
    mr: { name: 'ग्रीनो मील', subtitle: 'शक्तिशाली सेंद्रिय खत' },
    hi: { name: 'ग्रीनो मील', subtitle: 'शक्तिशाली जैविक खाद' },
    kn: { name: 'ಗ್ರೀನ್ನೋ ಮೀಲ್', subtitle: 'ಶಕ್ತಿಯುತ ಸಾವಯವ ಗೊಬ್ಬರ' }
  },
  'max root bucket': {
    mr: { name: 'मॅक्स रूट बकेट', subtitle: 'मजबूत पांढऱ्या मुळांच्या विकासासाठी रूट बूस्टर' },
    hi: { name: 'मैक्स रूट बकेट', subtitle: 'मजबूत सफेद जड़ों के विकास के लिए रूट बूस्टर' },
    kn: { name: 'ಮ್ಯಾಕ್ಸ್ ರೂಟ್ ಬಕೆಟ್', subtitle: 'ಬಲವಾದ ಬಿಳಿ ಬೇರುಗಳ ಬೆಳವಣಿಗೆಗೆ ರೂಟ್ ಬೂಸ್ಟರ್' }
  },
  'max root liquid': {
    mr: { name: 'मॅक्स रूट लिक्विड', subtitle: 'द्रवरूप रूट प्रमोटर' },
    hi: { name: 'मैक्स रूट लिक्विड', subtitle: 'तरल रूट प्रमोटर' },
    kn: { name: 'ಮ್ಯಾಕ್ಸ್ ರೂಟ್ ಲಿಕ್ವಿಡ್', subtitle: 'ದ್ರವ ರೂಟ್ ಪ್ರವರ್ತಕ' }
  },
  'max root': {
    mr: { name: 'मॅक्स रूट', subtitle: 'रूट विकास फॉर्म्युला' },
    hi: { name: 'मैक्स रूट', subtitle: 'रूट विकास फॉर्मूला' },
    kn: { name: 'ಮ್ಯಾಕ್ಸ್ ರೂಟ್', subtitle: 'ರೂಟ್ ಅಭಿವೃದ್ಧಿ ಸೂತ್ರ' }
  },
  'boroshine 25 kg': {
    mr: { name: 'बोरोशिन 25 किलो', subtitle: 'सूक्ष्म पोषक बोरॉन खत' },
    hi: { name: 'बोरोशिन 25 किलो', subtitle: 'सूक्ष्म पोषक बोरॉन उर्वरक' },
    kn: { name: 'ಬೊರೊಶಿನ್ 25 ಕೆ.ಜಿ', subtitle: 'ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶ ಬೋರಾನ್ ಗೊಬ್ಬರ' }
  },
  'boroshine 10 kg': {
    mr: { name: 'बोरोशिन 10 किलो', subtitle: 'सूक्ष्म पोषक बोरॉन खत' },
    hi: { name: 'बोरोशिन 10 किलो', subtitle: 'सूक्ष्म पोषक बोरॉन उर्वरक' },
    kn: { name: 'ಬೊರೊಶಿನ್ 10 ಕೆ.ಜಿ', subtitle: 'ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶ ಬೋರಾನ್ ಗೊಬ್ಬರ' }
  },
  'boroshine': {
    mr: { name: 'बोरोशिन', subtitle: 'सूक्ष्म पोषक बोरॉन खत' },
    hi: { name: 'बोरोशिन', subtitle: 'सूक्ष्म पोषक बोरॉन उर्वरक' },
    kn: { name: 'ಬೊರೊಶಿನ್', subtitle: 'ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶ ಬೋರಾನ್ ಗೊಬ್ಬರ' }
  },
  'calci richh': {
    mr: { name: 'कॅल्सी रिच', subtitle: 'कॅल्शियम व मॅग्नेशियम समृद्ध खत' },
    hi: { name: 'कैल्सी रिच', subtitle: 'कैल्शियम और मैग्नीशियम समृद्ध उर्वरक' },
    kn: { name: 'ಕ್ಯಾಲ್ಸಿ ರಿಚ್', subtitle: 'ಕ್ಯಾಲ್ಸಿಯಂ ಮತ್ತು ಮೆಗ್ನೀಸಿಯಮ್ ಸಮೃದ್ಧ ಗೊಬ್ಬರ' }
  },
  'calci rich': {
    mr: { name: 'कॅल्सी रिच', subtitle: 'कॅल्शियम व मॅग्नेशियम समृद्ध खत' },
    hi: { name: 'कैल्सी रिच', subtitle: 'कैल्शियम और मैग्नीशियम समृद्ध उर्वरक' },
    kn: { name: 'ಕ್ಯಾಲ್ಸಿ ರಿಚ್', subtitle: 'ಕ್ಯಾಲ್ಸಿಯಂ ಮತ್ತು ಮೆಗ್ನೀಸಿಯಮ್ ಸಮೃದ್ಧ ಗೊಬ್ಬರ' }
  },
  'magico': {
    mr: { name: 'मॅजिको', subtitle: '६ आवश्यक सूक्ष्म पोषक तत्वांचे मिश्रण' },
    hi: { name: 'मैजिको', subtitle: '६ आवश्यक सूक्ष्म पोषक तत्वों का मिश्रण' },
    kn: { name: 'ಮ್ಯಾಜಿಕೋ', subtitle: '೬ ಅಗತ್ಯ ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶಗಳ ಮಿಶ್ರಣ' }
  },
  'magico 6': {
    mr: { name: 'मॅजिको 6', subtitle: '६ आवश्यक सूक्ष्म पोषक तत्वांचे मिश्रण' },
    hi: { name: 'मैजिको 6', subtitle: '६ आवश्यक सूक्ष्म पोषक तत्वों का मिश्रण' },
    kn: { name: 'ಮ್ಯಾಜಿಕೋ 6', subtitle: '೬ ಅಗತ್ಯ ಸೂಕ್ಷ್ಮ ಪೋಷಕಾಂಶಗಳ ಮಿಶ್ರಣ' }
  },
  'silicon super spreader': {
    mr: { name: 'सिलिकॉन सुपर स्प्रेडर', subtitle: 'अति वेगवान पसरवणारा आणि शोषक घटक' },
    hi: { name: 'सिलिकॉन सुपर स्प्रेडर', subtitle: 'अत्यधिक प्रभावी स्प्रेडर और अवशोषक' },
    kn: { name: 'ಸಿಲಿಕಾನ್ ಸೂಪರ್ ಸ್ಪ್ರೆಡರ್', subtitle: 'ಅತ್ಯಂತ ಪರಿಣಾಮಕಾರಿ ಸ್ಪ್ರೆಡರ್ ಮತ್ತು ಹೀರಿಕೊಳ್ಳುವ ಏಜೆಂಟ್' }
  },
  'silicon spreader': {
    mr: { name: 'सिलिकॉन स्प्रेडर', subtitle: 'प्रभावी कृषी स्प्रेडर' },
    hi: { name: 'सिलिकॉन स्प्रेडर', subtitle: 'प्रभावी कृषि स्प्रेडर' },
    kn: { name: 'ಸಿಲಿಕಾನ್ ಸ್ಪ್ರೆಡರ್', subtitle: 'ಪರಿಣಾಮಕಾರಿ ಕೃಷಿ ಸ್ಪ್ರೆಡರ್' }
  }
};

export const findCatalogTranslation = (nameOrSlug, lang) => {
  if (!nameOrSlug || !lang || lang === 'en') return null;
  const raw = String(nameOrSlug).toLowerCase().trim();
  const clean = raw.replace(/[^a-z0-9]+/g, ' ').trim();
  
  if (PRODUCT_CATALOG_TRANSLATIONS[clean]?.[lang]) {
    return PRODUCT_CATALOG_TRANSLATIONS[clean][lang];
  }

  for (const [key, val] of Object.entries(PRODUCT_CATALOG_TRANSLATIONS)) {
    if (clean === key || clean.startsWith(key) || clean.includes(key) || key.includes(clean)) {
      if (val[lang]) return val[lang];
    }
  }

  return null;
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
    // Check if we have pre-defined accurate catalog translation for this name
    const catalogEntry = findCatalogTranslation(name, target.code);

    const [transName, transSubtitle, transDesc] = await Promise.all([
      name ? (catalogEntry?.name ? Promise.resolve(catalogEntry.name) : translateText(name, target.code)) : Promise.resolve(''),
      subtitle ? (catalogEntry?.subtitle && !subtitle ? Promise.resolve(catalogEntry.subtitle) : translateText(subtitle, target.code)) : Promise.resolve(''),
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

