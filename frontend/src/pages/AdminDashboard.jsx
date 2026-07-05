import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const AdminDashboard = () => {
  const [tab, setTab] = useState('temples');
  const [stats, setStats] = useState(null);
  const [temples, setTemples] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');

  const loadAll = async () => {
    setError('');
    try {
      const [statsRes, templesRes] = await Promise.all([
        api.get('/temples/admin/stats'),
        api.get('/temples'),
      ]);
      setStats(statsRes.data);
      setTemples(templesRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load admin data.');
    }
  };

  const loadBookings = async () => {
    try {
      const { data } = await api.get('/bookings');
      setBookings(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load bookings.');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (tab === 'bookings') loadBookings();
  }, [tab]);

  const handleDeactivate = async (templeId) => {
    if (!window.confirm('Remove this temple from public listings?')) return;
    try {
      await api.delete(`/temples/${templeId}`);
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not remove this temple.');
    }
  };

  return (
    <section className="section container">
      <div className="section-heading" style={{ textAlign: 'left', marginBottom: 20 }}>
        <span className="eyebrow">Control Center</span>
        <h2>Admin Dashboard</h2>
      </div>

      {error && <div className="form-error-banner">{error}</div>}

      {stats && (
        <div className="admin-stats">
          <div className="stat-card">
            <div className="stat-num">{stats.templeCount}</div>
            <div className="stat-label">Active Temples</div>
          </div>
          <div className="stat-card">
            <div className="stat-num">{stats.slotCount}</div>
            <div className="stat-label">Total Slots Published</div>
          </div>
          <div className="stat-card">
            <div className="stat-num">{stats.bookingCount}</div>
            <div className="stat-label">Total Bookings</div>
          </div>
          <div className="stat-card">
            <div className="stat-num">₹{stats.totalRevenue}</div>
            <div className="stat-label">Total Revenue</div>
          </div>
        </div>
      )}

      <div className="tabs">
        <button className={`tab-btn ${tab === 'temples' ? 'active' : ''}`} onClick={() => setTab('temples')}>Temples</button>
        <button className={`tab-btn ${tab === 'bookings' ? 'active' : ''}`} onClick={() => setTab('bookings')}>Bookings</button>
      </div>

      {tab === 'temples' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ border: 'none', margin: 0 }}>Temples</h3>
            <Link to="/admin/temples/new" className="btn btn-primary btn-sm">+ Add Temple</Link>
          </div>
          <table>
            <thead>
              <tr>
                <th>Name</th><th>City</th><th>Pooja Types</th><th></th>
              </tr>
            </thead>
            <tbody>
              {temples.map((t) => (
                <tr key={t._id}>
                  <td>{t.name}</td>
                  <td>{t.city}, {t.state}</td>
                  <td>{t.poojaTypes.length}</td>
                  <td style={{ display: 'flex', gap: 8 }}>
                    <Link to={`/admin/temples/${t._id}/edit`} className="btn btn-outline btn-sm">Edit</Link>
                    <Link to={`/admin/temples/${t._id}/slots`} className="btn btn-outline btn-sm">Slots</Link>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDeactivate(t._id)}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'bookings' && (
        <div className="card">
          <h3>All Bookings</h3>
          <table>
            <thead>
              <tr>
                <th>Ref</th><th>Devotee</th><th>Temple</th><th>Date</th><th>Amount</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b._id}>
                  <td>{b.bookingRef}</td>
                  <td>{b.user?.name}</td>
                  <td>{b.temple?.name}</td>
                  <td>{new Date(b.slot.date).toLocaleDateString('en-IN')}</td>
                  <td>₹{b.totalAmount}</td>
                  <td><span className={`status-tag status-${b.status}`}>{b.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default AdminDashboard;
