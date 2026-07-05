import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';

const AdminSlots = () => {
  const { id: templeId } = useParams();
  const [temple, setTemple] = useState(null);
  const [slots, setSlots] = useState([]);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ date: '', startTime: '', endTime: '', capacity: 50 });
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    try {
      const [templeRes, slotsRes] = await Promise.all([
        api.get(`/temples/${templeId}`),
        api.get(`/slots/temple/${templeId}`, { params: { date: form.date || undefined } }),
      ]);
      setTemple(templeRes.data);
      setSlots(slotsRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load slots.');
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templeId]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post('/slots', { temple: templeId, ...form, capacity: Number(form.capacity) });
      setForm({ date: '', startTime: '', endTime: '', capacity: 50 });
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create slot.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (slotId) => {
    if (!window.confirm('Delete this slot?')) return;
    try {
      await api.delete(`/slots/${slotId}`);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete slot.');
    }
  };

  return (
    <section className="section container">
      <div className="section-heading" style={{ textAlign: 'left' }}>
        <h2>Manage Slots {temple ? `- ${temple.name}` : ''}</h2>
      </div>

      {error && <div className="form-error-banner">{error}</div>}

      <div className="card">
        <h3>Add a new slot</h3>
        <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr auto', gap: 12, alignItems: 'end' }}>
          <div className="field" style={{ marginBottom: 0 }}>
            <label>Date</label>
            <input type="date" name="date" value={form.date} onChange={handleChange} required />
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label>Start time</label>
            <input type="time" name="startTime" value={form.startTime} onChange={handleChange} required />
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label>End time</label>
            <input type="time" name="endTime" value={form.endTime} onChange={handleChange} required />
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label>Capacity</label>
            <input type="number" min="1" name="capacity" value={form.capacity} onChange={handleChange} required />
          </div>
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? 'Adding...' : 'Add Slot'}
          </button>
        </form>
      </div>

      <div className="card">
        <h3>Existing slots</h3>
        <table>
          <thead>
            <tr><th>Date</th><th>Time</th><th>Capacity</th><th>Booked</th><th>Available</th><th></th></tr>
          </thead>
          <tbody>
            {slots.map((s) => (
              <tr key={s._id}>
                <td>{new Date(s.date).toLocaleDateString('en-IN')}</td>
                <td>{s.startTime} - {s.endTime}</td>
                <td>{s.capacity}</td>
                <td>{s.bookedCount}</td>
                <td>{s.availableSeats}</td>
                <td><button className="btn btn-danger btn-sm" onClick={() => handleDelete(s._id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {slots.length === 0 && <p style={{ color: '#5A463F' }}>No slots published yet.</p>}
      </div>
    </section>
  );
};

export default AdminSlots;
