import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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
      } catch {
        // Fallback already in place
      }
    };

    loadSettings();
    window.addEventListener('settings_updated', loadSettings);
    return () => window.removeEventListener('settings_updated', loadSettings);
  }, []);

  const renderAnnouncementSet = () => (
    <>
      {/* 1. Welcome Message Pill */}
      <span className="announcement-pill announcement-pill-welcome">
        <span className="pill-icon">✨</span>
        <span className="pill-text">{t('announcement.welcome', 'Welcome to Sunttekagro')}</span>
      </span>

      <span className="announcement-sep">✦</span>

      {/* 2. Free Shipping / Announcement Promo Pill */}
      <Link to={defaultAnnouncements[0].href} className="announcement-pill announcement-pill-promo">
        <span className="pill-icon">🚚</span>
        <span className="pill-text">
          {announcementText.includes('Free Shipping') || announcementText.includes('मोफत') || announcementText.includes('मुफ्त') || announcementText.includes('ಉಚಿತ')
            ? t('announcement.freeShipping', announcementText)
            : announcementText}
        </span>
      </Link>

      <span className="announcement-sep">✦</span>

      {/* 3. WhatsApp Help & Support Pill */}
      <a
        href="https://wa.me/919372219396?text=Hello%20Sunttekagro%2C%20I%20need%20assistance."
        target="_blank"
        rel="noopener noreferrer"
        className="announcement-pill announcement-pill-whatsapp"
        title="Chat on WhatsApp (+91 9372219396)"
      >
        <span className="whatsapp-badge-icon">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="#25D366">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
        </span>
        <span className="pill-label">{t('announcement.needHelp', 'Need Help?')}</span>
        <span className="pill-number">+91 9372219396</span>
      </a>

      <span className="announcement-sep">✦</span>

      {/* 4. Instagram Handle Pill */}
      <a
        href={INSTAGRAM_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="announcement-pill announcement-pill-instagram"
        title="Follow us on Instagram @sunttekagricultureproducts"
      >
        <InstagramLogo size={18} />
        <span className="pill-text">@sunttekagricultureproducts</span>
      </a>

      <span className="announcement-sep">✦</span>
    </>
  );

  return (
    <div className="announcement-bar-wrapper">
      <style>{`
        .announcement-bar-wrapper {
          background: linear-gradient(90deg, #EA580C 0%, #FF6A00 25%, #FF7A00 50%, #FF6A00 75%, #EA580C 100%);
          color: #FFFFFF;
          font-size: 1.02rem;
          padding: 13px 0;
          overflow: hidden;
          white-space: nowrap;
          position: relative;
          box-shadow: 0 2px 10px rgba(234, 88, 12, 0.22);
          border-bottom: 1px solid rgba(255, 255, 255, 0.15);
          user-select: none;
        }

        .marquee-track-continuous {
          display: flex;
          width: max-content;
          animation: marquee-smooth-loop 38s linear infinite;
        }

        .marquee-track-continuous:hover {
          animation-play-state: paused;
        }

        .marquee-group-segment {
          display: flex;
          align-items: center;
          gap: 32px;
          padding-right: 32px;
          flex-shrink: 0;
        }

        @keyframes marquee-smooth-loop {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        .announcement-sep {
          color: rgba(255, 255, 255, 0.65);
          font-size: 0.95rem;
          display: inline-flex;
          align-items: center;
        }

        .announcement-pill {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          color: #FFFFFF;
          text-decoration: none;
          font-size: 1.02rem;
          font-weight: 750;
          letter-spacing: 0.015em;
          padding: 6px 16px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.18);
          border: 1.5px solid rgba(255, 255, 255, 0.45);
          backdrop-filter: blur(4px);
          transition: all 0.22s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
          cursor: pointer;
        }

        .announcement-pill:hover {
          background: rgba(255, 255, 255, 0.32);
          border-color: #FFFFFF;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.16);
        }

        .announcement-pill-welcome {
          cursor: default;
          background: rgba(255, 255, 255, 0.16);
        }

        .announcement-pill-welcome:hover {
          background: rgba(255, 255, 255, 0.24);
          transform: none;
        }

        .announcement-pill-promo {
          background: rgba(255, 255, 255, 0.18);
        }

        .pill-icon {
          font-size: 1.15rem;
          display: inline-flex;
          align-items: center;
          line-height: 1;
        }

        .pill-text {
          font-size: 1.02rem;
          font-weight: 750;
          letter-spacing: 0.015em;
          color: #FFFFFF;
        }

        .whatsapp-badge-icon {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: #FFFFFF;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.18);
          flex-shrink: 0;
        }

        .pill-label {
          font-size: 1.02rem;
          font-weight: 750;
        }

        .pill-number {
          font-size: 1.02rem;
          font-weight: 900;
          letter-spacing: 0.03em;
          color: #FFFFFF;
        }

        .announcement-pill-instagram {
          background: rgba(255, 255, 255, 0.16);
          border: 1.5px solid rgba(255, 255, 255, 0.42);
        }

        @media (max-width: 768px) {
          .announcement-bar-wrapper {
            padding: 10px 0;
            font-size: 0.90rem;
          }
          .marquee-group-segment {
            gap: 20px;
            padding-right: 20px;
          }
          .marquee-track-continuous {
            animation-duration: 32s;
          }
          .announcement-pill {
            padding: 5px 12px;
            gap: 6px;
            font-size: 0.90rem;
          }
          .pill-text, .pill-label, .pill-number {
            font-size: 0.90rem;
          }
          .whatsapp-badge-icon {
            width: 22px;
            height: 22px;
          }
        }
      `}</style>

      {/* Infinite Seamless Marquee Track */}
      <div className="marquee-track-continuous">
        <div className="marquee-group-segment">
          {renderAnnouncementSet()}
        </div>
        <div className="marquee-group-segment" aria-hidden="true">
          {renderAnnouncementSet()}
        </div>
      </div>
    </div>
  );
};

export default AnnouncementBar;
