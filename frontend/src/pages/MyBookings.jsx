import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/bookings/my');
      setBookings(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Cancel this darshan booking? This cannot be undone.')) return;
    setCancellingId(bookingId);
    try {
      await api.put(`/bookings/${bookingId}/cancel`);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not cancel this booking.');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <section className="section container">
      <div className="section-heading" style={{ textAlign: 'left', marginBottom: 26 }}>
        <span className="eyebrow">Your Journey</span>
        <h2>My Bookings</h2>
      </div>

      {loading && <div className="loading-state">Loading your bookings...</div>}
      {!loading && error && <div className="form-error-banner">{error}</div>}
      {!loading && !error && bookings.length === 0 && (
        <div className="empty-state">
          <div className="icon">🕉️</div>
          <p>You haven't booked a darshan yet.</p>
          <Link to="/" className="btn btn-primary" style={{ marginTop: 14 }}>Browse Temples</Link>
        </div>
      )}

      {!loading && bookings.map((b) => (
        <div className="card booking-card" key={b._id}>
          <div className="booking-ref-badge">{b.bookingRef}</div>
          <div>
            <h3 style={{ fontSize: '1.15rem', marginBottom: 4 }}>{b.temple.name}</h3>
            <p style={{ color: '#5A463F', fontSize: '0.88rem', margin: 0 }}>
              {b.poojaType} &middot; {new Date(b.slot.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} &middot; {b.slot.startTime}-{b.slot.endTime}
            </p>
            <p style={{ color: '#5A463F', fontSize: '0.88rem', margin: '4px 0 0' }}>
              {b.devotees.length} devotee(s) &middot; ₹{b.totalAmount}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className={`status-tag status-${b.status}`}>{b.status}</div>
            {b.status === 'confirmed' && (
              <button
                className="btn btn-danger btn-sm"
                style={{ marginTop: 10 }}
                onClick={() => handleCancel(b._id)}
                disabled={cancellingId === b._id}
              >
                {cancellingId === b._id ? 'Cancelling...' : 'Cancel'}
              </button>
            )}
          </div>
        </div>
      ))}
    </section>
  );
};

export default MyBookings;
