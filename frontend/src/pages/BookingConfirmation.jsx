import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';

const BookingConfirmation = () => {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get(`/bookings/${id}`);
        setBooking(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load this booking.');
      }
    };
    load();
  }, [id]);

  if (error) return <div className="container section"><div className="form-error-banner">{error}</div></div>;
  if (!booking) return <div className="loading-state">Loading confirmation...</div>;

  return (
    <div className="confirmation-wrap">
      <div className="confirmation-icon">🙏</div>
      <h2>Your darshan is booked</h2>
      <p style={{ color: '#5A463F' }}>
        A confirmation with your booking reference is shown below. Please carry a valid ID for
        each devotee to the temple.
      </p>

      <div className="confirmation-card">
        <div className="summary-row"><span>Booking reference</span><span><strong>{booking.bookingRef}</strong></span></div>
        <div className="summary-row"><span>Temple</span><span>{booking.temple.name}</span></div>
        <div className="summary-row"><span>Pooja type</span><span>{booking.poojaType}</span></div>
        <div className="summary-row"><span>Date</span><span>{new Date(booking.slot.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span></div>
        <div className="summary-row"><span>Time slot</span><span>{booking.slot.startTime} - {booking.slot.endTime}</span></div>
        <div className="summary-row"><span>Devotees</span><span>{booking.devotees.map((d) => d.name).join(', ')}</span></div>
        <div className="summary-row"><span>Contact number</span><span>{booking.contactPhone}</span></div>
        <div className="summary-row total"><span>Amount paid</span><span>₹{booking.totalAmount}</span></div>
      </div>

      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 26 }}>
        <Link to="/my-bookings" className="btn btn-primary">View My Bookings</Link>
        <Link to="/" className="btn btn-outline">Browse More Temples</Link>
      </div>
    </div>
  );
};

export default BookingConfirmation;
