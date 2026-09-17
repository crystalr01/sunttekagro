import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../../context/LanguageContext';
import InstagramLogo, { INSTAGRAM_URL } from '../ui/InstagramLogo';

const defaultAnnouncements = [
  { text: 'Free Shipping on Orders Above ₹250', href: '/collections/fertilizers' },
];

const stripLeadingEmojis = (str) => {
  if (!str) return '';
  return String(str).replace(/^[\s🚚🚛📦✨⭐🌟💬📞📸]+/u, '').trim();
};

const AnnouncementBar = () => {
  const { t } = useTranslation();
  const [announcementText, setAnnouncementText] = useState(() => {
    try {
      const saved = localStorage.getItem('Sunttekagro_admin_announcement');
      return saved ? stripLeadingEmojis(saved) : defaultAnnouncements[0].text;
    } catch {
      return defaultAnnouncements[0].text;
    }
  });

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const saved = localStorage.getItem('Sunttekagro_admin_announcement');
        if (saved) setAnnouncementText(stripLeadingEmojis(saved));

        const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/settings`);
        if (res.ok) {
          const data = await res.json();
          if (data.settings?.announcementText) {
            const clean = stripLeadingEmojis(data.settings.announcementText);
            setAnnouncementText(clean);
            try {
              localStorage.setItem('Sunttekagro_admin_announcement', clean);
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

  const renderAnnouncementSet = () => {
    const welcomeText = stripLeadingEmojis(t('announcement.welcome', 'Welcome to Sunttekagro'));
    const rawShipping = (
      announcementText.includes('Free Shipping') ||
      announcementText.includes('मोफत') ||
      announcementText.includes('मुफ्त') ||
      announcementText.includes('ಉಚಿತ')
    ) ? t('announcement.freeShipping', announcementText) : announcementText;
    const cleanShipping = stripLeadingEmojis(rawShipping);

    return (
      <>
        {/* 1. Welcome Message */}
        <span className="announcement-item announcement-item-welcome">
          <span className="announcement-icon">✨</span>
          <span className="announcement-text">{welcomeText}</span>
        </span>

        <span className="announcement-sep" aria-hidden="true">✦</span>

        {/* 2. Free Shipping / Offers Promo */}
        <Link to={defaultAnnouncements[0].href} className="announcement-item announcement-item-interactive announcement-item-promo">
          <span className="announcement-icon">🚚</span>
          <span className="announcement-text">{cleanShipping}</span>
          <span className="announcement-cta-badge">
            {t('announcement.shopNow', 'Shop Now')} →
          </span>
        </Link>

        <span className="announcement-sep" aria-hidden="true">✦</span>

        {/* 3. WhatsApp Help & Support */}
        <a
          href="https://wa.me/919372219396?text=Hello%20Sunttekagro%2C%20I%20need%20assistance."
          target="_blank"
          rel="noopener noreferrer"
          className="announcement-item announcement-item-interactive announcement-item-whatsapp"
          title="Chat on WhatsApp (+91 9372219396)"
        >
          <span className="announcement-wa-badge">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="13" height="13" fill="#25D366">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
          </span>
          <span className="announcement-label">{t('announcement.needHelp', 'Need Help?')}</span>
          <span className="announcement-number">+91 9372219396</span>
        </a>

        <span className="announcement-sep" aria-hidden="true">✦</span>

        {/* 4. Instagram Handle */}
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="announcement-item announcement-item-interactive announcement-item-instagram"
          title="Follow us on Instagram @sunttekagricultureproducts"
        >
          <InstagramLogo size={16} />
          <span className="announcement-text">@sunttekagricultureproducts</span>
        </a>

        <span className="announcement-sep" aria-hidden="true">✦</span>
      </>
    );
  };

  return (
    <div className="announcement-bar-wrapper">
      <style>{`
        .announcement-bar-wrapper {
          background: linear-gradient(90deg, #9A3412 0%, #C2410C 20%, #EA580C 50%, #C2410C 80%, #9A3412 100%);
          color: #FFFFFF;
          font-size: 0.94rem;
          padding: 8px 0;
          overflow: hidden;
          white-space: nowrap;
          position: relative;
          box-shadow: 0 2px 10px rgba(154, 52, 18, 0.28);
          border-bottom: 1px solid rgba(255, 255, 255, 0.18);
          user-select: none;
        }

        .marquee-track-continuous {
          display: flex;
          width: max-content;
          animation: marquee-smooth-loop 36s linear infinite;
        }

        .marquee-track-continuous:hover {
          animation-play-state: paused;
        }

        .marquee-group-segment {
          display: flex;
          align-items: center;
          gap: 28px;
          padding-right: 28px;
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
          color: #FDE047;
          font-size: 0.80rem;
          display: inline-flex;
          align-items: center;
          opacity: 0.9;
          text-shadow: 0 0 6px rgba(253, 224, 71, 0.5);
          user-select: none;
        }

        .announcement-item {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #FFFFFF;
          text-decoration: none;
          font-size: 0.94rem;
          font-weight: 650;
          letter-spacing: 0.015em;
          padding: 4px 6px;
          border-radius: 6px;
          background: transparent;
          border: none;
          backdrop-filter: none;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .announcement-item-interactive {
          cursor: pointer;
        }

        .announcement-item-interactive:hover {
          color: #FFFFFF;
          transform: translateY(-1px);
          text-shadow: 0 1px 8px rgba(0, 0, 0, 0.35);
        }

        .announcement-item-welcome {
          cursor: default;
        }

        .announcement-icon {
          font-size: 1.05rem;
          display: inline-flex;
          align-items: center;
          line-height: 1;
        }

        .announcement-text {
          font-size: 0.94rem;
          font-weight: 650;
          color: #FFFFFF;
        }

        .announcement-cta-badge {
          display: inline-flex;
          align-items: center;
          background: #FFFFFF;
          color: #EA580C;
          font-size: 0.74rem;
          font-weight: 800;
          padding: 2px 10px;
          border-radius: 999px;
          margin-left: 6px;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.16);
          transition: transform 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
          line-height: 1.25;
        }

        .announcement-item-interactive:hover .announcement-cta-badge {
          background: #FFF7ED;
          transform: scale(1.05);
          box-shadow: 0 3px 8px rgba(0, 0, 0, 0.25);
        }

        .announcement-wa-badge {
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: #FFFFFF;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.18);
          flex-shrink: 0;
        }

        .announcement-label {
          font-size: 0.94rem;
          font-weight: 650;
          color: #FFFFFF;
        }

        .announcement-number {
          font-size: 0.94rem;
          font-weight: 800;
          letter-spacing: 0.025em;
          color: #FFFFFF;
        }

        @media (max-width: 768px) {
          .announcement-bar-wrapper {
            padding: 7px 0;
            font-size: 0.86rem;
          }
          .marquee-group-segment {
            gap: 18px;
            padding-right: 18px;
          }
          .marquee-track-continuous {
            animation-duration: 30s;
          }
          .announcement-item {
            gap: 6px;
            font-size: 0.86rem;
            padding: 2px 4px;
          }
          .announcement-text, .announcement-label, .announcement-number {
            font-size: 0.86rem;
          }
          .announcement-cta-badge {
            font-size: 0.68rem;
            padding: 1px 7px;
          }
          .announcement-wa-badge {
            width: 20px;
            height: 20px;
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
