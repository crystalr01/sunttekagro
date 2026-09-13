import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SETTINGS_FILE = path.resolve(__dirname, '../data/siteSettings.json');

const DEFAULT_SETTINGS = {
  announcementText: '🚚 Free Shipping on Orders Above ₹250',
  heroSettings: {
    imageUrl: '/images/hero_img.png',
    smallTitle: 'ORGANIC & CHEMICAL FREE',
    mainTitle: 'Empower Your Soil With Premium Agricultural Nutrients',
    description: 'Discover high-yield bio-fertilizers, organic plant tonics, and balanced soil revitalizers specially engineered for Indian agriculture.',
    buttonText: 'Explore Fertilizers'
  },
  chargesSettings: {
    gstEnabled: true,
    gstRate: 5,
    gstType: 'exclusive',
    shippingFee: 50,
    freeShippingThreshold: 250,
    handlingFee: 0,
    isCodAvailable: true
  }
};

const readSettingsFromFile = () => {
  try {
    if (fs.existsSync(SETTINGS_FILE)) {
      const data = fs.readFileSync(SETTINGS_FILE, 'utf-8');
      return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
    }
  } catch (err) {
    console.error('Error reading siteSettings.json:', err.message);
  }
  return DEFAULT_SETTINGS;
};

const writeSettingsToFile = (settings) => {
  try {
    const dir = path.dirname(SETTINGS_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error('Error writing siteSettings.json:', err.message);
    return false;
  }
};

// @desc    Get all global site settings
// @route   GET /api/settings
// @access  Public
export const getSettings = async (req, res) => {
  try {
    const settings = readSettingsFromFile();
    res.json({ success: true, settings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Update global site settings
// @route   POST /api/settings
// @access  Admin or Public with Secret
export const updateSettings = async (req, res) => {
  try {
    const current = readSettingsFromFile();
    const { announcementText, heroSettings, chargesSettings } = req.body;

    const updated = {
      ...current,
      announcementText: announcementText !== undefined ? announcementText : current.announcementText,
      heroSettings: heroSettings ? { ...current.heroSettings, ...heroSettings } : current.heroSettings,
      chargesSettings: chargesSettings ? { ...current.chargesSettings, ...chargesSettings } : current.chargesSettings
    };

    writeSettingsToFile(updated);
    res.json({ success: true, message: 'Settings saved successfully', settings: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
