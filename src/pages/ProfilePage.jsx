import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, Heart, CreditCard, MapPin, User as UserIcon, Shield, Clock, Gift, ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const ProfilePage = () => {
  const { user, token, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/account/login');
      return;
    }

    const fetchRecentlyViewed = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/users/recently-viewed`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();
        
        if (response.ok) {
          setRecentlyViewed(data);
        }
      } catch (error) {
        console.error('Error fetching recently viewed', error);
      } finally {
        setLoading(false);
      }
    };

    const fetchProfileData = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/auth/profile`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();
        if (response.ok) {
          setProfileData(data);
        }
      } catch (error) {
        console.error('Error fetching profile', error);
      }
    };

    fetchRecentlyViewed();
    fetchProfileData();
  }, [user, token, navigate]);

  const cards = [
    {
      title: 'Your Orders',
      description: 'Track, return, or buy things again',
      icon: <Package size={36} color="var(--green-primary)" />,
      link: '/account/orders'
    },
    {
      title: 'Your Wishlist',
      description: 'View or modify your saved items',
      icon: <Heart size={36} color="var(--orange-primary)" />,
      link: '/wishlist'
    },
    {
      title: 'Login & Security',
      description: 'Edit login, name, and mobile number',
      icon: <Shield size={36} color="var(--green-primary)" />,
      link: '/account/security'
    },
    {
      title: 'Your Addresses',
      description: 'Edit addresses for orders and gifts',
      icon: <MapPin size={36} color="var(--orange-primary)" />,
      link: '/account/addresses'
    },

    {
      title: 'Contact Us',
      description: 'Contact our customer service',
      icon: <UserIcon size={36} color="var(--orange-primary)" />,
      link: '/pages/contacts'
    }
  ];

  return (
    <div style={{ background: 'var(--off-white)', minHeight: '80vh', paddingBottom: 60 }}>
      {/* Premium Profile Header */}
      <div style={{ 
        background: 'linear-gradient(135deg, var(--green-dark) 0%, #1a3d28 100%)',
        padding: 'clamp(40px, 6vw, 60px) 20px',
        color: '#fff',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Subtle decorative circles */}
        <div style={{ position: 'absolute', top: -50, right: -50, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <div style={{ position: 'absolute', bottom: -100, left: '10%', width: 300, height: 300, borderRadius: '50%', background: 'rgba(255,255,255,0.03)' }} />
        
        <div style={{ maxWidth: 1000, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', zIndex: 2, flexWrap: 'wrap', gap: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            {/* Avatar */}
            <div style={{ 
              width: 80, height: 80, borderRadius: '50%', 
              background: 'linear-gradient(135deg, var(--orange-primary) 0%, #e8603e 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2.5rem', fontWeight: 700, color: '#fff',
              boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
              fontFamily: 'var(--font-display)'
            }}>
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div>
              <h1 style={{ fontSize: 'clamp(1.5rem, 4vw, 2.2rem)', fontFamily: 'var(--font-display)', margin: '0 0 8px 0', fontWeight: 700 }}>
                Hi, {user?.name || 'Fertilizer Lover'}! 🌿
              </h1>
              <p style={{ margin: 0, color: 'rgba(255,255,255,0.85)', fontSize: '0.95rem', letterSpacing: '0.02em', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span>{user?.email}</span>
                {user?.phone && (
                  <>
                    <span style={{ opacity: 0.5 }}>•</span>
                    <span>📱 {user.phone.startsWith('+') ? user.phone : `+91 ${user.phone}`}</span>
                  </>
                )}
              </p>
            </div>
          </div>
          <button 
            onClick={logout} 
            style={{ 
              background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
              color: '#fff', padding: '10px 24px', borderRadius: 'var(--radius-full)', 
              fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer',
              transition: 'all 0.2s ease', backdropFilter: 'blur(4px)'
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.2)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; }}
          >
            Sign Out
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 1000, margin: '-30px auto 0', padding: '0 20px', position: 'relative', zIndex: 10 }}>
        
        {/* Modern Grid */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', 
          gap: 20,
          marginBottom: 60
        }}>
          {cards.map((card, idx) => (
            <Link key={idx} to={card.link} style={{ 
              display: 'flex', 
              gap: 20, 
              padding: 24, 
              background: '#fff',
              borderRadius: 'var(--radius-lg)', 
              textDecoration: 'none',
              color: 'inherit',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
              border: '1px solid rgba(0,0,0,0.04)',
              position: 'relative',
              overflow: 'hidden'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.08)';
              e.currentTarget.style.borderColor = 'rgba(45, 90, 39, 0.2)'; // green primary approx
              e.currentTarget.querySelector('.card-icon').style.transform = 'scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.03)';
              e.currentTarget.style.borderColor = 'rgba(0,0,0,0.04)';
              e.currentTarget.querySelector('.card-icon').style.transform = 'none';
            }}
            >
              <div className="card-icon" style={{ 
                flexShrink: 0, 
                width: 56, height: 56, 
                borderRadius: '50%', 
                background: 'var(--cream-light)', 
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'transform 0.3s ease'
              }}>
                {card.icon}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <h3 style={{ margin: '0 0 6px 0', fontSize: '1.15rem', color: 'var(--text-dark)', fontWeight: 700 }}>{card.title}</h3>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-light)', lineHeight: 1.4 }}>{card.description}</p>
              </div>
            </Link>
          ))}
        </div>

        {/* Wallet & Rewards Section */}
        {profileData && (
          <div style={{ background: '#fff', borderRadius: 'var(--radius-xl)', padding: 'clamp(24px, 4vw, 40px)', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.04)', marginBottom: 60 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
              <div style={{ background: 'var(--green-pale)', padding: 10, borderRadius: '50%' }}>
                <Gift size={24} color="var(--green-primary)" />
              </div>
              <h2 style={{ fontSize: '1.8rem', margin: 0, fontFamily: 'var(--font-display)', color: 'var(--text-dark)', fontWeight: 700 }}>
                Wallet & Rewards
              </h2>
            </div>
            
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, marginBottom: 20 }}>
              <div style={{ flex: '0 1 280px', background: 'linear-gradient(135deg, var(--green-primary) 0%, #1a3622 100%)', borderRadius: '16px', padding: 24, color: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'center', boxShadow: '0 8px 24px rgba(11,60,45,0.15)' }}>
                <div style={{ fontSize: '0.95rem', marginBottom: 6, opacity: 0.9, fontWeight: 600 }}>Available Balance</div>
                <div style={{ fontSize: '2.4rem', fontWeight: 800, fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'baseline', gap: 4 }}>
                  {profileData.walletPoints || 0} <span style={{ fontSize: '1.1rem', fontWeight: 600, opacity: 0.9 }}>Pts</span>
                </div>
                <div style={{ fontSize: '0.8rem', opacity: 0.75, marginTop: 12, lineHeight: 1.4 }}>1 Point = ₹1. Use points at checkout for discounts.</div>
              </div>
              <div style={{ flex: '1 1 320px', display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ fontSize: '1.05rem', marginBottom: 12, color: 'var(--text-dark)', fontWeight: 700 }}>Transaction History</h3>
                {profileData.rewardTransactions && profileData.rewardTransactions.length > 0 ? (
                  <div style={{ flex: 1, maxHeight: 220, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, paddingRight: 6 }}>
                    {profileData.rewardTransactions.map(tx => (
                      <div key={tx.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', border: '1px solid var(--border-light)', borderRadius: 10, background: '#fafafa' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div style={{ background: tx.type === 'EARNED' ? '#e6f4ea' : (tx.type === 'REDEEMED' ? '#fce8e8' : '#f1f5f9'), padding: 8, borderRadius: '50%', display: 'flex' }}>
                            {tx.type === 'EARNED' ? <ArrowDownRight size={16} color="var(--green-primary)" /> : <ArrowUpRight size={16} color={tx.type === 'REDEEMED' ? '#ef4444' : '#64748b'} />}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--text-dark)', fontSize: '0.9rem', marginBottom: 2 }}>{tx.description}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>{new Date(tx.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</div>
                          </div>
                        </div>
                        <div style={{ fontWeight: 700, fontSize: '0.95rem', color: tx.type === 'EARNED' ? 'var(--green-primary)' : (tx.type === 'REDEEMED' ? '#ef4444' : '#64748b') }}>
                          {tx.type === 'EARNED' ? '+' : (tx.type === 'REDEEMED' ? '-' : '')}{Math.abs(tx.points)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, textAlign: 'center', background: '#F8FAFC', border: '1px dashed #E2E8F0', borderRadius: 12, color: '#64748B', fontSize: '0.9rem' }}>
                    No transactions yet. Buy fertilizers to earn points!
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Premium Recently Viewed */}
        <div style={{ background: '#fff', borderRadius: 'var(--radius-xl)', padding: 'clamp(24px, 4vw, 40px)', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
            <div style={{ background: 'var(--orange-pale)', padding: 10, borderRadius: '50%' }}>
              <Clock size={24} color="var(--orange-primary)" />
            </div>
            <h2 style={{ fontSize: '1.8rem', margin: 0, fontFamily: 'var(--font-display)', color: 'var(--text-dark)', fontWeight: 700 }}>
              Recently Viewed
            </h2>
          </div>

          {loading ? (
            <div style={{ display: 'flex', gap: 20, overflowX: 'auto', paddingBottom: 16 }}>
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="skeleton-box" style={{ width: 220, height: 300, borderRadius: 'var(--radius-lg)', flexShrink: 0 }}></div>
              ))}
              <style>{`
                .skeleton-box {
                  background: linear-gradient(90deg, #E2E8F0 25%, #F8FAFC 50%, #E2E8F0 75%);
                  background-size: 200% 100%;
                  animation: shimmer 1.5s infinite linear;
                }
                @keyframes shimmer {
                  0% { background-position: 200% 0; }
                  100% { background-position: -200% 0; }
                }
              `}</style>
            </div>
          ) : recentlyViewed.length === 0 ? (
            <div style={{ padding: '60px 0', textAlign: 'center', color: 'var(--text-light)', background: 'var(--off-white)', borderRadius: 'var(--radius-lg)' }}>
              <div style={{ fontSize: '3rem', marginBottom: 16, opacity: 0.5 }}>🌱</div>
              <p style={{ fontSize: '1.1rem', margin: 0 }}>You have no recently viewed items.</p>
              <Link to="/collections/fertilizers" className="btn btn-primary" style={{ marginTop: 24, display: 'inline-block' }}>
                Explore Fertilizers
              </Link>
            </div>
          ) : (
            <div className="hide-scrollbar" style={{ 
              display: 'flex', 
              gap: 20, 
              overflowX: 'auto', 
              paddingBottom: 16,
              WebkitOverflowScrolling: 'touch'
            }}>
              {recentlyViewed.map((product) => (
                <Link 
                  key={product.id} 
                  to={`/products/${product.id}`}
                  style={{ 
                    width: 220, 
                    flexShrink: 0, 
                    textDecoration: 'none',
                    borderRadius: 'var(--radius-lg)',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'all 0.3s ease',
                    backgroundColor: '#fff',
                    border: '1px solid rgba(0,0,0,0.06)'
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'translateY(-6px)';
                    e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.08)';
                    e.currentTarget.querySelector('img').style.transform = 'scale(1.05)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = 'none';
                    e.currentTarget.style.boxShadow = 'none';
                    e.currentTarget.querySelector('img').style.transform = 'none';
                  }}
                >
                  <div style={{ height: 220, background: '#f9f9f9', position: 'relative', overflow: 'hidden' }}>
                    <img src={product.image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }} />
                  </div>
                  <div style={{ padding: '16px 20px' }}>
                    <h4 style={{ margin: '0 0 8px 0', fontSize: '1rem', color: 'var(--text-dark)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: 600 }}>
                      {product.name}
                    </h4>
                    <div style={{ color: 'var(--orange-primary)', fontWeight: 800, fontSize: '1.05rem' }}>
                      ₹{product.price}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes pulse {
          0% { opacity: 0.6; }
          50% { opacity: 0.3; }
          100% { opacity: 0.6; }
        }
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}} />
    </div>
  );
};

export default ProfilePage;
