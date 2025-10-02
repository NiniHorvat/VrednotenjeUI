// src/components/Navbar.jsx
import React, { useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { UserContext } from '../App';
import './Navbar.css';

export default function Navbar() {
  const user = useContext(UserContext);
  const token = localStorage.getItem('jwt');
  const navigate = useNavigate();

  if (!token) return null;

  const logout = () => {
    localStorage.removeItem('jwt');
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <NavLink to="/" className="navbar-logo">Log2Fly</NavLink>
      </div>

      <ul className="nav-links">
        <li>
          <NavLink to="/" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Home</NavLink>
        </li>
        <li>
          <NavLink to="/events" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Events</NavLink>
        </li>
        <li>
          <NavLink to="/add-flight" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Dodaj let</NavLink>
        </li>
        <li>
          <NavLink to="/dnevnik" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Dnevnik letov</NavLink>
        </li>
        <li>
          <NavLink to="/reserve" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Rezerviraj letalo</NavLink>
        </li>
        <li>
          <NavLink to="/my-reservations" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Moje rezervacije</NavLink>
        </li>

        {user?.is_admin && (
          <>
            <li>
              <NavLink to="/events/new" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Create Event</NavLink>
            </li>
            <li>
              <NavLink to="/admin" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Admin Dashboard</NavLink>
            </li>
          </>
        )}
      </ul>

      <button className="btn-logout" onClick={logout}>
        Logout
      </button>
    </nav>
  );
}
