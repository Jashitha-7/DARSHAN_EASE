import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const buildNextDays = (count = 6) => {
  const days = [];
  for (let i = 0; i < count; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    d.setHours(0, 0, 0, 0);
    days.push(d);
  }
  return days;
};

const formatISO = (date) => date.toISOString().split('T')[0];

const TempleDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [temple, setTemple] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const days = useMemo(() => buildNextDays(6), []);
  const [selectedDate, setSelectedDate] = useState(days[0]);
  const [selectedPooja, setSelectedPooja] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/temples/${id}`);
        setTemple(data);
        if (data.poojaTypes?.length) setSelectedPooja(data.poojaTypes[0].name);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load this temple.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  useEffect(() => {
    const loadSlots = async () => {
      try {
        const { data } = await api.get(`/slots/temple/${id}`, {
          params: { date: formatISO(selectedDate) },
        });
        setSlots(data);
        setSelectedSlot(null);
      } catch (err) {
        setSlots([]);
      }
    };
    if (id) loadSlots();
  }, [id, selectedDate]);

  const handleProceed = () => {
    if (!user) {
      navigate('/login', { state: { from: { pathname: `/temples/${id}` } } });
      return;
    }
    navigate(`/book/${id}`, {
      state: { slotId: selectedSlot._id, poojaType: selectedPooja },
    });
  };

  if (loading) return <div className="loading-state">Loading temple details...</div>;
  if (error) return <div className="container section"><div className="form-error-banner">{error}</div></div>;
  if (!temple) return null;

  const chosenPooja = temple.poojaTypes.find((p) => p.name === selectedPooja);

  return (
    <>
      <section className="temple-hero">
        <div className="temple-hero-inner">
          <div className="temple-hero-img">
            <img src={temple.imageUrl} alt={temple.name} />
          </div>
          <div>
            <span className="hero-eyebrow">{temple.deity}</span>
            <h1>{temple.name}</h1>
            <div className="temple-meta-row">
              <span>📍 {temple.address}</span>
              <span>🕒 {temple.timings}</span>
            </div>
            <p style={{ color: '#E9DCC8', maxWidth: 620 }}>{temple.description}</p>
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="detail-grid">
          <div>
            <div className="card">
              <h3>Choose a pooja / darshan type</h3>
              {temple.poojaTypes.map((p) => (
                <label className="pooja-option" key={p._id}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <input
                      type="radio"
                      name="pooja"
                      value={p.name}
                      checked={selectedPooja === p.name}
                      onChange={() => setSelectedPooja(p.name)}
                    />
                    <div>
                      <div className="pooja-option-name">{p.name}</div>
                      {p.description && <div className="pooja-option-desc">{p.description}</div>}
                    </div>
                  </div>
                  <div className="pooja-price">{p.price === 0 ? 'Free' : `₹${p.price}`}</div>
                </label>
              ))}
            </div>

            <div className="card">
              <h3>Pick a date</h3>
              <div className="date-strip">
                {days.map((d) => (
                  <button
                    type="button"
                    key={d.toISOString()}
                    className={`date-chip ${formatISO(d) === formatISO(selectedDate) ? 'active' : ''}`}
                    onClick={() => setSelectedDate(d)}
                  >
                    <span className="dow">{d.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
                    <span className="dnum">{d.getDate()}</span>
                  </button>
                ))}
              </div>

              <h3 style={{ borderBottom: 'none', marginBottom: 10 }}>Available slots</h3>
              {slots.length === 0 && (
                <p style={{ color: '#5A463F', fontSize: '0.9rem' }}>
                  No slots have been published for this date yet. Try another day.
                </p>
              )}
              <div className="slot-grid">
                {slots.map((slot) => {
                  const isFull = slot.availableSeats <= 0;
                  return (
                    <button
                      type="button"
                      key={slot._id}
                      disabled={isFull}
                      className={`slot-chip ${selectedSlot?._id === slot._id ? 'active' : ''} ${isFull ? 'full' : ''}`}
                      onClick={() => setSelectedSlot(slot)}
                    >
                      {slot.startTime} - {slot.endTime}
                      <span className="seats">{isFull ? 'Full' : `${slot.availableSeats} seats left`}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div>
            <div className="card" style={{ position: 'sticky', top: 90 }}>
              <h3>Your selection</h3>
              <div className="summary-row"><span>Temple</span><span>{temple.name}</span></div>
              <div className="summary-row"><span>Pooja type</span><span>{selectedPooja || '-'}</span></div>
              <div className="summary-row"><span>Date</span><span>{selectedDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span></div>
              <div className="summary-row"><span>Time slot</span><span>{selectedSlot ? `${selectedSlot.startTime} - ${selectedSlot.endTime}` : 'Not selected'}</span></div>
              <div className="summary-row"><span>Price per devotee</span><span>{chosenPooja?.price === 0 ? 'Free' : `₹${chosenPooja?.price || 0}`}</span></div>
              <button
                className="btn btn-primary btn-block"
                style={{ marginTop: 18 }}
                disabled={!selectedSlot || !selectedPooja}
                onClick={handleProceed}
              >
                Continue to devotee details
              </button>
              {!user && (
                <p style={{ fontSize: '0.78rem', color: '#5A463F', marginTop: 10, textAlign: 'center' }}>
                  You'll be asked to log in before confirming.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default TempleDetail;
