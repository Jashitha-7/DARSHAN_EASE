import { useEffect, useState } from 'react';
import api from '../api/axios';
import TempleCard from '../components/TempleCard';
import GopuramDivider from '../components/GopuramDivider';

const Home = () => {
  const [temples, setTemples] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTemples = async (query = '') => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/temples', { params: query ? { search: query } : {} });
      setTemples(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load temples right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemples();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchTemples(search);
  };

  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <div>
            <span className="hero-eyebrow">Skip the queue, keep the devotion</span>
            <h1>Book your <em>darshan</em>, arrive with peace of mind</h1>
            <p className="lede">
              Reserve time-slotted darshan tickets at temples across India. Pick your pooja,
              choose a slot that fits your travel plans, and carry your confirmation straight
              to the temple gates.
            </p>
            <div className="hero-search">
              <form onSubmit={handleSearch}>
                <div className="field" style={{ marginBottom: 12 }}>
                  <label htmlFor="search">Find a temple</label>
                  <input
                    id="search"
                    type="text"
                    placeholder="Search by temple, deity, or city"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-gold btn-block">Search Temples</button>
              </form>
            </div>
          </div>
          <div className="hero-arch-frame">
            <img
              src="https://images.unsplash.com/photo-1621996659490-3bd1fdaeb7ca?w=900"
              alt="Devotees at a temple gopuram entrance"
            />
          </div>
        </div>
        <GopuramDivider />
      </section>

      <section className="section container">
        <div className="section-heading">
          <span className="eyebrow">Featured Temples</span>
          <h2>Choose where your journey begins</h2>
          <p>Every listing shows live slot availability and the pooja options offered on-site.</p>
        </div>

        {loading && <div className="loading-state">Loading temples...</div>}
        {!loading && error && <div className="form-error-banner">{error}</div>}
        {!loading && !error && temples.length === 0 && (
          <div className="empty-state">
            <div className="icon">🙏</div>
            <p>No temples match your search. Try a different name or city.</p>
          </div>
        )}
        {!loading && !error && temples.length > 0 && (
          <div className="temple-grid">
            {temples.map((temple) => (
              <TempleCard key={temple._id} temple={temple} />
            ))}
          </div>
        )}
      </section>
    </>
  );
};

export default Home;
