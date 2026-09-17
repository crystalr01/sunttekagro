import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar } from 'lucide-react';
import { useTranslation } from '../../context/LanguageContext';
import InstagramLogo, { INSTAGRAM_URL } from '../ui/InstagramLogo';

const defaultAnnouncements = [
  { text: '🚚 Free Shipping on Orders Above ₹250', href: '/collections/fertilizers' },
];

const AnnouncementBar = () => {
  const { t } = useTranslation();
  const [announcementText, setAnnouncementText] = useState(() => {
    try {
      return localStorage.getItem('Sunttekagro_admin_announcement') || defaultAnnouncements[0].text;
    } catch {
      return defaultAnnouncements[0].text;
    }
  });

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const saved = localStorage.getItem('Sunttekagro_admin_announcement');
        if (saved) setAnnouncementText(saved);

        const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/settings`);
        if (res.ok) {
          const data = await res.json();
          if (data.settings?.announcementText) {
            setAnnouncementText(data.settings.announcementText);
            try {
              localStorage.setItem('Sunttekagro_admin_announcement', data.settings.announcementText);
            } catch {}
          }
        }
      } catch (err) {
        // Fallback already in place
      }
    };

    loadSettings();
    window.addEventListener('settings_updated', loadSettings);
    return () => window.removeEventListener('settings_updated', loadSettings);
  }, []);

  return (
    <div style={{ background: '#ff7000', color: '#FFF', fontSize: '0.85rem', padding: '10px 0', overflow: 'hidden', whiteSpace: 'nowrap' }}>
      <style>{`
        @keyframes marquee-slide-all {
          0% { transform: translateX(100vw); }
          100% { transform: translateX(-100%); }
        }
        .marquee-container-all {
          display: inline-flex;
          align-items: center;
          gap: 15vw; /* Adjust gap to spread them out naturally */
          animation: marquee-slide-all 42s linear infinite;
          padding: 0 20px;
        }
        .marquee-container-all:hover {
          animation-play-state: paused;
        }
        @media (max-width: 768px) {
          .hide-mobile-announce {
            display: none !important;
          }
          .marquee-container-all {
            gap: 5vw;
            animation-duration: 35s;
          }
        }
      `}</style>
      
      <div className="marquee-container-all">
        {/* Left */}
        <div className="hide-mobile-announce" style={{ color: '#FFFFFF', fontWeight: 800, letterSpacing: '0.02em' }}>
          {t('announcement.welcome', 'Welcome to Sunttekagro')}
        </div>

        {/* Center */}
        <div style={{ fontWeight: 800, letterSpacing: '0.02em' }}>
          <Link to={defaultAnnouncements[0].href} style={{ color: '#FFFFFF', textDecoration: 'none', fontWeight: 800 }}>
            {announcementText.includes('Free Shipping') || announcementText.includes('मोफत') || announcementText.includes('मुफ्त') || announcementText.includes('ಉಚಿತ')
              ? t('announcement.freeShipping', announcementText)
              : announcementText}
          </Link>
        </div>

        <div className="hide-mobile-announce" style={{ display: 'inline-flex', alignItems: 'center', gap: 12, color: '#FFFFFF', fontWeight: 700 }}>
          <span style={{ color: '#FFFFFF', fontWeight: 700 }}>{t('announcement.helpContact', 'Need Help? +91 9372219396')}</span>
          <span style={{ color: '#FFFFFF', opacity: 0.7 }}>|</span>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            title="Follow us on Instagram @sunttekagricultureproducts"
            style={{
              color: '#FFFFFF',
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontWeight: 700
            }}
          >
            <InstagramLogo size={16} /> @sunttekagricultureproducts
          </a>
        </div>
      </div>
    </div>
  );
};

export default AnnouncementBar;
