import { useState } from 'react';
import { Calendar, Clock, Video, CheckCircle, ArrowRight } from 'lucide-react';

const doctors = [
  { name: 'Dr. Ananya Sharma', exp: '8+ Years Exp', spec: 'Fertilizer Pathologist', img: 'https://images.unsplash.com/photo-1594824813566-78a9c3795b77?w=300&h=300&fit=crop' },
  { name: 'Dr. Rajesh Patil', exp: '12+ Years Exp', spec: 'Soil & Fertilizer Specialist', img: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=300&h=300&fit=crop' },
  { name: 'Priya Deshmukh', exp: '6+ Years Exp', spec: 'Pest & Fungal Care Expert', img: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&h=300&fit=crop' },
];

const DrGreenPage = () => {
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [booked, setBooked] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', issue: '' });

  const handleBook = (e) => {
    e.preventDefault();
    if (form.name && form.phone && selectedSlot) {
      setBooked(true);
    }
  };

  return (
    <div style={{ background: 'var(--off-white)', minHeight: '80vh' }}>
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg, var(--green-primary) 0%, var(--green-dark) 100%)', padding: 'clamp(60px, 8vw, 100px) 0', color: '#fff', textAlign: 'center' }}>
        <div className="container">
          <span style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', padding: '6px 18px', borderRadius: 'var(--radius-full)', fontSize: '0.8rem', fontWeight: 600, display: 'inline-block', marginBottom: 16 }}>
            🩺 Doctor Green — Free Fertilizer Clinic
          </span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 3.2rem)', fontWeight: 700, marginBottom: 16 }}>
            Free Video Consultation with Fertilizer Doctors
          </h1>
          <p style={{ fontSize: '1.05rem', color: 'rgba(255,255,255,0.85)', maxWidth: 580, margin: '0 auto' }}>
            Yellowing leaves? Pest issues? Book a free 15-minute 1-on-1 video call with certified Sunttek Agriculture products horticulturists.
          </p>
        </div>
      </div>

      <div className="container" style={{ padding: 'clamp(32px, 5vw, 64px) var(--container-padding)' }}>
        {/* Doctors Grid */}
        <div style={{ marginBottom: 48 }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 24, textAlign: 'center' }}>
            Meet Our Horticulturists
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }} className="dr-grid">
            {doctors.map((doc, idx) => (
              <div key={idx} style={{ background: 'var(--white)', padding: 24, borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-light)', textAlign: 'center' }}>
                <img src={doc.img} alt={doc.name} style={{ width: 90, height: 90, borderRadius: '50%', objectFit: 'cover', margin: '0 auto 14px', border: '3px solid var(--green-pale)' }} />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 4 }}>{doc.name}</h3>
                <span style={{ fontSize: '0.78rem', color: 'var(--green-primary)', fontWeight: 600, display: 'block', marginBottom: 4 }}>{doc.spec}</span>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-light)' }}>{doc.exp}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Booking Form */}
        <div style={{ maxWidth: 600, margin: '0 auto', background: 'var(--white)', padding: 'clamp(28px, 4vw, 44px)', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-md)', border: '1px solid var(--border-light)' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: 8, textAlign: 'center' }}>
            Book Your Free Video Call
          </h2>
          <p style={{ color: 'var(--text-light)', fontSize: '0.88rem', textAlign: 'center', marginBottom: 28 }}>
            Choose a convenient time slot below:
          </p>

          {booked ? (
            <div style={{ textAlign: 'center', padding: '24px 0' }}>
              <div style={{ fontSize: '3rem', marginBottom: 12 }}>🎉</div>
              <h3 style={{ fontSize: '1.3rem', color: 'var(--green-primary)', fontWeight: 700, marginBottom: 8 }}>
                Consultation Booked Successfully!
              </h3>
              <p style={{ color: 'var(--text-medium)', fontSize: '0.9rem', marginBottom: 20 }}>
                We've sent the Google Meet join link to your phone/WhatsApp. See you soon!
              </p>
              <button className="btn btn-primary" onClick={() => setBooked(false)}>
                Book Another Slot
              </button>
            </div>
          ) : (
            <form onSubmit={handleBook}>
              <div className="form-group">
                <label className="form-label" htmlFor="dr-name">Your Full Name</label>
                <input
                  id="dr-name"
                  type="text"
                  className="form-input"
                  placeholder="Enter your name"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="dr-phone">WhatsApp Phone Number</label>
                <input
                  id="dr-phone"
                  type="tel"
                  className="form-input"
                  placeholder="+91 98765 43210"
                  value={form.phone}
                  onChange={e => setForm({ ...form, phone: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="dr-issue">Describe Your Fertilizer Issue</label>
                <textarea
                  id="dr-issue"
                  className="form-input"
                  rows={3}
                  placeholder="e.g. Yellow leaves on my Peace Lily, white spots on soil..."
                  value={form.issue}
                  onChange={e => setForm({ ...form, issue: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Select Available Slot</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                  {['Today 4:00 PM', 'Today 5:30 PM', 'Tomorrow 11:00 AM', 'Tomorrow 2:00 PM', 'Tomorrow 6:00 PM', 'Fri 10:00 AM'].map(slot => (
                    <button
                      type="button"
                      key={slot}
                      onClick={() => setSelectedSlot(slot)}
                      style={{
                        padding: '10px 6px',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        border: '1.5px solid',
                        borderColor: selectedSlot === slot ? 'var(--green-primary)' : 'var(--border)',
                        background: selectedSlot === slot ? 'var(--green-pale)' : 'var(--white)',
                        color: selectedSlot === slot ? 'var(--green-primary)' : 'var(--text-medium)',
                        cursor: 'pointer'
                      }}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg"
                style={{ width: '100%', justifyContent: 'center', marginTop: 12 }}
                id="dr-book-btn"
              >
                <Video size={18} /> Confirm Free Appointment
              </button>
            </form>
          )}
        </div>
      </div>
      <style>{`@media(max-width:768px){.dr-grid{grid-template-columns:1fr!important;}}`}</style>
    </div>
  );
};

export default DrGreenPage;
