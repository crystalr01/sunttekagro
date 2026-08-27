import { Sparkles } from 'lucide-react';

const RewardsClubWidget = ({ price = 449 }) => {
  const coins = Math.round(price * 0.1); // 10% back in coins

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, #FFF9E6 0%, #FFF3CC 100%)',
        border: '1.5px solid #F5C842',
        borderRadius: 'var(--radius-md)',
        padding: '10px 14px',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        marginBottom: 20
      }}
    >
      <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#F5C842', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1A1A1A', flexShrink: 0 }}>
        <Sparkles size={16} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#664D00', display: 'block' }}>
          Fertilizer Parent Rewards Club
        </span>
        <span style={{ fontSize: '0.78rem', color: '#856404' }}>
          Earn <strong>{coins} Fertilizer Coins</strong> (₹{coins} value) on this purchase!
        </span>
      </div>
    </div>
  );
};

export default RewardsClubWidget;
