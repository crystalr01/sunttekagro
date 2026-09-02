import { useState } from 'react';
import { Check, Sparkles, Package, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';

const plans = [
  {
    id: 'sub-starter',
    name: 'Starter Parent',
    desc: '1 Surprise Easy-Care Fertilizer + Ceramic Pot delivered every month.',
    price: 499,
    mrp: 699,
    badge: 'Popular',
    bg: 'var(--white)',
    features: ['1 Air-purifying fertilizer/month', 'Matching ceramic fertilizer', 'AGRO care card included', 'Cancel anytime']
  },
  {
    id: 'sub-duo',
    name: 'Green Duo',
    desc: '2 Curated Exotic Fertilizers + Premium Pots delivered every month.',
    price: 899,
    mrp: 1299,
    badge: 'Best Value',
    bg: 'var(--green-pale)',
    features: ['2 Curated fertilizers/month', '2 Matching fertilizers', '1 Free Organic Fertilizer', 'Priority WhatsApp support', 'Cancel anytime']
  },
  {
    id: 'sub-exotic',
    name: 'Collector Box',
    desc: '3 Rare & Collector Fertilizers + Designer Fertilizers every month.',
    price: 1499,
    mrp: 1999,
    badge: 'Premium',
    bg: 'var(--white)',
    features: ['3 Rare collector fertilizers/month', '3 Designer handmade pots', 'Free monthly Doctor Green consultation', 'Free delivery across India', 'Cancel anytime']
  }
];

const PlantSubscriptionPage = () => {
  const { addToCart } = useCart();
  const [subscribed, setSubscribed] = useState(null);

  const handleSubscribe = (plan) => {
    addToCart({ id: plan.id, name: `Subscription: ${plan.name}`, price: plan.price, image: 'https://images.unsplash.com/photo-1585664811087-47f65abbad64?w=400&h=400&fit=crop', category: 'subscription' });
    setSubscribed(plan.name);
    setTimeout(() => setSubscribed(null), 3000);
  };

  return (
    <div style={{ background: 'var(--off-white)', minHeight: '80vh' }}>
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg, var(--green-primary) 0%, var(--green-dark) 100%)', padding: 'clamp(60px, 8vw, 100px) 0', color: '#fff', textAlign: 'center' }}>
        <div className="container">
          <span style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', padding: '6px 18px', borderRadius: 'var(--radius-full)', fontSize: '0.8rem', fontWeight: 600, display: 'inline-block', marginBottom: 16 }}>
            📦 Sunttek Agriculture products Monthly Fertilizer Subscription
          </span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 3.2rem)', fontWeight: 700, marginBottom: 16 }}>
            Fresh Fertilizers Delivered to Your Door Every Month
          </h1>
          <p style={{ fontSize: '1.05rem', color: 'rgba(255,255,255,0.85)', maxWidth: 580, margin: '0 auto' }}>
            Unbox joy! Receive healthy, hand-picked AGRO fertilizers in premium pots delivered straight to your home with care cards.
          </p>
        </div>
      </div>

      <div className="container" style={{ padding: 'clamp(32px, 5vw, 64px) var(--container-padding)' }}>
        {/* Plans Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, marginBottom: 48 }} className="sub-grid">
          {plans.map(plan => (
            <div
              key={plan.id}
              style={{
                background: plan.bg,
                padding: '32px 28px',
                borderRadius: 'var(--radius-xl)',
                border: '2px solid',
                borderColor: plan.badge === 'Best Value' ? 'var(--green-primary)' : 'var(--border-light)',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: plan.badge === 'Best Value' ? 'var(--shadow-lg)' : 'var(--shadow-sm)'
              }}
            >
              <span style={{ position: 'absolute', top: 16, right: 16, background: plan.badge === 'Best Value' ? 'var(--green-primary)' : 'var(--accent-orange)', color: '#fff', fontSize: '0.68rem', fontWeight: 700, padding: '3px 10px', borderRadius: 'var(--radius-full)' }}>
                {plan.badge}
              </span>

              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 8 }}>{plan.name}</h3>
              <p style={{ color: 'var(--text-medium)', fontSize: '0.85rem', lineHeight: 1.6, marginBottom: 20 }}>{plan.desc}</p>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 24 }}>
                <span style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--green-primary)' }}>₹{plan.price}</span>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textDecoration: 'line-through' }}>₹{plan.mrp}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>/ month</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 28, flex: 1 }}>
                {plan.features.map((feat, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', color: 'var(--text-dark)' }}>
                    <Check size={16} color="var(--green-primary)" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              <button
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={() => handleSubscribe(plan)}
              >
                {subscribed === plan.name ? '✓ Added to Cart!' : 'Subscribe Now'}
              </button>
            </div>
          ))}
        </div>
      </div>
      <style>{`@media(max-width:1024px){.sub-grid{grid-template-columns:1fr!important;}}`}</style>
    </div>
  );
};

export default PlantSubscriptionPage;
