import { useState } from 'react';
import { ShoppingCart, Check, Plus } from 'lucide-react';
import { useCart } from '../../context/CartContext';

const potAddon = { id: 901, name: 'Ceramic Fertilizer - White (6 inch)', price: 349, image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=200&h=200&fit=crop' };
const soilAddon = { id: 902, name: 'Sunttekagro Organic Potting Mix (2 kg)', price: 249, image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=200&h=200&fit=crop' };

const BundleOffer = ({ product }) => {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const rawTotal = product.price + potAddon.price + soilAddon.price;
  const bundlePrice = Math.round(rawTotal * 0.85); // 15% off

  const handleAddBundle = () => {
    addToCart(product, 1, product.variants[0]);
    addToCart(potAddon, 1);
    addToCart(soilAddon, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };

  return (
    <div style={{ background: 'linear-gradient(135deg, var(--green-pale) 0%, #E8F4E5 100%)', borderRadius: 'var(--radius-xl)', padding: 'clamp(16px, 4vw, 24px)', border: '1.5px solid var(--green-mint)', marginBottom: 32 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <span style={{ background: 'var(--green-primary)', color: '#fff', fontSize: '0.7rem', fontWeight: 700, padding: '3px 10px', borderRadius: 'var(--radius-full)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Frequently Bought Together
          </span>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-dark)', marginTop: 6 }}>
            Complete Your Gardening Bundle & Save 15%
          </h3>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--green-primary)' }}>₹{bundlePrice}</span>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textDecoration: 'line-through', marginLeft: 8 }}>₹{rawTotal}</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }} className="bundle-grid">
        {[
          { name: product.name, price: product.price, img: product.image },
          { name: potAddon.name, price: potAddon.price, img: potAddon.image },
          { name: soilAddon.name, price: soilAddon.price, img: soilAddon.image }
        ].map((item, idx) => (
          <div key={idx} style={{ background: 'var(--white)', padding: 12, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: 10, position: 'relative', minWidth: 0 }}>
            <img src={item.img} alt={item.name} style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }} />
            <div style={{ overflow: 'hidden', minWidth: 0, flex: 1 }}>
              <p style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-dark)', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</p>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--green-primary)' }}>₹{item.price}</span>
            </div>
          </div>
        ))}
      </div>

      <button
        className="btn btn-primary"
        style={{ width: '100%', justifyContent: 'center', background: added ? 'var(--green-dark)' : undefined }}
        onClick={handleAddBundle}
        id="add-bundle-btn"
      >
        <ShoppingCart size={18} />
        {added ? '✓ Bundle Added to Cart!' : `Add All 3 to Cart (₹${bundlePrice})`}
      </button>

      <style>{`@media(max-width:640px){.bundle-grid{grid-template-columns:minmax(0,1fr)!important;}}`}</style>
    </div>
  );
};

export default BundleOffer;
