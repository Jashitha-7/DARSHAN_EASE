import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PrivateRoute from './components/PrivateRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import TempleDetail from './pages/TempleDetail';
import BookingForm from './pages/BookingForm';
import BookingConfirmation from './pages/BookingConfirmation';
import MyBookings from './pages/MyBookings';
import AdminDashboard from './pages/AdminDashboard';
import AdminTempleForm from './pages/AdminTempleForm';
import AdminSlots from './pages/AdminSlots';

function App() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/temples/:id" element={<TempleDetail />} />

          <Route path="/book/:id" element={<PrivateRoute><BookingForm /></PrivateRoute>} />
          <Route path="/booking-confirmation/:id" element={<PrivateRoute><BookingConfirmation /></PrivateRoute>} />
          <Route path="/my-bookings" element={<PrivateRoute><MyBookings /></PrivateRoute>} />

          <Route path="/admin" element={<PrivateRoute adminOnly><AdminDashboard /></PrivateRoute>} />
          <Route path="/admin/temples/new" element={<PrivateRoute adminOnly><AdminTempleForm /></PrivateRoute>} />
          <Route path="/admin/temples/:id/edit" element={<PrivateRoute adminOnly><AdminTempleForm /></PrivateRoute>} />
          <Route path="/admin/temples/:id/slots" element={<PrivateRoute adminOnly><AdminSlots /></PrivateRoute>} />

          <Route path="*" element={<div className="container section"><h2>Page not found</h2></div>} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
