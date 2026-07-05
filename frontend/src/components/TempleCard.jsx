import { Link } from 'react-router-dom';

const TempleCard = ({ temple }) => {
  const lowestPrice = temple.poojaTypes?.length
    ? Math.min(...temple.poojaTypes.map((p) => p.price))
    : 0;

  return (
    <div className="temple-card">
      <div className="temple-card-img">
        <img
          src={temple.imageUrl || 'https://images.unsplash.com/photo-1600100397608-f0d5c1b95b52?w=800'}
          alt={`${temple.name} temple`}
        />
      </div>
      <div className="temple-card-body">
        <h3>{temple.name}</h3>
        <div className="temple-deity">{temple.deity}</div>
        <div className="temple-location">📍 {temple.city}, {temple.state}</div>
        <div className="temple-card-footer">
          <span style={{ fontSize: '0.82rem', color: '#5A463F' }}>
            {lowestPrice === 0 ? 'Free darshan available' : `From ₹${lowestPrice}`}
          </span>
          <Link to={`/temples/${temple._id}`} className="btn btn-primary btn-sm">
            Book Darshan
          </Link>
        </div>
      </div>
    </div>
  );
};

export default TempleCard;
