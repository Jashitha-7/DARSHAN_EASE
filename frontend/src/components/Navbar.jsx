import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner container">
        <Link to="/" className="brand">
          <span className="brand-mark">🛕</span> DarshanEase
        </Link>

        <nav className="nav-links">
          <NavLink to="/" end>Temples</NavLink>
          {user && <NavLink to="/my-bookings">My Bookings</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
        </nav>

        <div className="nav-user">
          {user ? (
            <>
              <span className="nav-pill">{user.name.split(' ')[0]}</span>
              <button className="btn btn-outline btn-sm" onClick={handleLogout} style={{ color: '#F6EFDF', borderColor: '#F6EFDF' }}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm" style={{ color: '#F6EFDF', borderColor: '#F6EFDF' }}>
                Log in
              </Link>
              <Link to="/register" className="btn btn-gold btn-sm">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
