import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';

const emptyPooja = () => ({ name: '', description: '', price: 0 });

const AdminTempleForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '', deity: '', city: '', state: '', address: '',
    description: '', imageUrl: '', timings: '6:00 AM - 8:00 PM',
  });
  const [poojaTypes, setPoojaTypes] = useState([emptyPooja()]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    const load = async () => {
      try {
        const { data } = await api.get(`/temples/${id}`);
        setForm({
          name: data.name, deity: data.deity, city: data.city, state: data.state,
          address: data.address, description: data.description, imageUrl: data.imageUrl,
          timings: data.timings,
        });
        setPoojaTypes(data.poojaTypes.length ? data.poojaTypes : [emptyPooja()]);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load temple.');
      }
    };
    load();
  }, [id, isEdit]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handlePoojaChange = (index, field, value) => {
    setPoojaTypes((prev) => prev.map((p, i) => (i === index ? { ...p, [field]: value } : p)));
  };

  const addPooja = () => setPoojaTypes((prev) => [...prev, emptyPooja()]);
  const removePooja = (index) => setPoojaTypes((prev) => prev.filter((_, i) => i !== index));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        poojaTypes: poojaTypes
          .filter((p) => p.name.trim())
          .map((p) => ({ ...p, price: Number(p.price) || 0 })),
      };
      if (isEdit) {
        await api.put(`/temples/${id}`, payload);
      } else {
        await api.post('/temples', payload);
      }
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save temple.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section container" style={{ maxWidth: 800 }}>
      <div className="section-heading" style={{ textAlign: 'left' }}>
        <h2>{isEdit ? 'Edit Temple' : 'Add New Temple'}</h2>
      </div>

      {error && <div className="form-error-banner">{error}</div>}

      <form onSubmit={handleSubmit} className="card">
        <div className="field"><label>Temple name</label><input name="name" value={form.name} onChange={handleChange} required /></div>
        <div className="field"><label>Presiding deity</label><input name="deity" value={form.deity} onChange={handleChange} required /></div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div className="field"><label>City</label><input name="city" value={form.city} onChange={handleChange} required /></div>
          <div className="field"><label>State</label><input name="state" value={form.state} onChange={handleChange} required /></div>
        </div>
        <div className="field"><label>Full address</label><input name="address" value={form.address} onChange={handleChange} required /></div>
        <div className="field"><label>Timings</label><input name="timings" value={form.timings} onChange={handleChange} /></div>
        <div className="field"><label>Image URL</label><input name="imageUrl" value={form.imageUrl} onChange={handleChange} placeholder="https://..." /></div>
        <div className="field"><label>Description</label><textarea name="description" rows="3" value={form.description} onChange={handleChange} /></div>

        <h3 style={{ marginTop: 24 }}>Pooja / Darshan Types</h3>
        {poojaTypes.map((p, index) => (
          <div key={index} style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr 0.8fr auto', gap: 10, marginBottom: 10 }}>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Name</label>
              <input value={p.name} onChange={(e) => handlePoojaChange(index, 'name', e.target.value)} />
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Description</label>
              <input value={p.description} onChange={(e) => handlePoojaChange(index, 'description', e.target.value)} />
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Price (₹)</label>
              <input type="number" min="0" value={p.price} onChange={(e) => handlePoojaChange(index, 'price', e.target.value)} />
            </div>
            <button type="button" className="remove-devotee" onClick={() => removePooja(index)}>✕</button>
          </div>
        ))}
        <button type="button" className="btn btn-outline btn-sm" onClick={addPooja} style={{ marginBottom: 24 }}>
          + Add pooja type
        </button>

        <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Temple'}
        </button>
      </form>
    </section>
  );
};

export default AdminTempleForm;
