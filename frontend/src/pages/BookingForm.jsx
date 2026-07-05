import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const emptyDevotee = () => ({ name: '', age: '', idProofNumber: '' });

const BookingForm = () => {
  const { id: templeId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const { slotId, poojaType } = location.state || {};

  const [temple, setTemple] = useState(null);
  const [slot, setSlot] = useState(null);
  const [devotees, setDevotees] = useState([emptyDevotee()]);
  const [contactPhone, setContactPhone] = useState(user?.phone || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!slotId || !poojaType) {
      navigate(`/temples/${templeId}`, { replace: true });
      return;
    }
    const load = async () => {
      try {
        const [templeRes, slotsRes] = await Promise.all([
          api.get(`/temples/${templeId}`),
          api.get(`/slots/temple/${templeId}`),
        ]);
        setTemple(templeRes.data);
        const foundSlot = slotsRes.data.find((s) => s._id === slotId);
        setSlot(foundSlot || null);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load booking details.');
      }
    };
    load();
  }, [templeId, slotId, poojaType, navigate]);

  const pooja = temple?.poojaTypes.find((p) => p.name === poojaType);
  const totalAmount = pooja ? pooja.price * devotees.length : 0;

  const handleDevoteeChange = (index, field, value) => {
    setDevotees((prev) => prev.map((d, i) => (i === index ? { ...d, [field]: value } : d)));
  };

  const addDevotee = () => {
    if (slot && devotees.length >= slot.availableSeats) return;
    setDevotees((prev) => [...prev, emptyDevotee()]);
  };

  const removeDevotee = (index) => {
    if (devotees.length === 1) return;
    setDevotees((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    for (const d of devotees) {
      if (!d.name.trim() || !d.age) {
        setError('Please fill in the name and age for every devotee.');
        return;
      }
    }
    if (!contactPhone.trim()) {
      setError('Please provide a contact phone number.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/bookings', {
        templeId,
        slotId,
        poojaType,
        contactPhone,
        devotees: devotees.map((d) => ({ ...d, age: Number(d.age) })),
      });
      navigate(`/booking-confirmation/${data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (error && !temple) {
    return <div className="container section"><div className="form-error-banner">{error}</div></div>;
  }
  if (!temple || !slot) return <div className="loading-state">Loading booking form...</div>;

  return (
    <section className="section container">
      <div className="detail-grid">
        <div className="card">
          <h3>Devotee details</h3>
          {error && <div className="form-error-banner">{error}</div>}
          <form onSubmit={handleSubmit}>
            {devotees.map((d, index) => (
              <div className="devotee-row" key={index}>
                <div className="field">
                  <label>Full name</label>
                  <input
                    type="text"
                    value={d.name}
                    onChange={(e) => handleDevoteeChange(index, 'name', e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label>Age</label>
                  <input
                    type="number"
                    min="0"
                    value={d.age}
                    onChange={(e) => handleDevoteeChange(index, 'age', e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label>ID proof (optional)</label>
                  <input
                    type="text"
                    value={d.idProofNumber}
                    onChange={(e) => handleDevoteeChange(index, 'idProofNumber', e.target.value)}
                  />
                </div>
                <button
                  type="button"
                  className="remove-devotee"
                  onClick={() => removeDevotee(index)}
                  aria-label="Remove devotee"
                  disabled={devotees.length === 1}
                >
                  ✕
                </button>
              </div>
            ))}

            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={addDevotee}
              disabled={devotees.length >= slot.availableSeats}
              style={{ marginBottom: 22 }}
            >
              + Add another devotee
            </button>

            <div className="field">
              <label htmlFor="contactPhone">Contact phone number</label>
              <input
                id="contactPhone"
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                required
              />
            </div>

            <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>
              {submitting ? 'Confirming booking...' : `Confirm Booking - ₹${totalAmount}`}
            </button>
          </form>
        </div>

        <div className="card" style={{ position: 'sticky', top: 90 }}>
          <h3>Order summary</h3>
          <div className="summary-row"><span>Temple</span><span>{temple.name}</span></div>
          <div className="summary-row"><span>Pooja type</span><span>{poojaType}</span></div>
          <div className="summary-row"><span>Date</span><span>{new Date(slot.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span></div>
          <div className="summary-row"><span>Time slot</span><span>{slot.startTime} - {slot.endTime}</span></div>
          <div className="summary-row"><span>Devotees</span><span>{devotees.length}</span></div>
          <div className="summary-row"><span>Price per devotee</span><span>{pooja?.price === 0 ? 'Free' : `₹${pooja?.price}`}</span></div>
          <div className="summary-row total"><span>Total amount</span><span>₹{totalAmount}</span></div>
        </div>
      </div>
    </section>
  );
};

export default BookingForm;
