import React, { useEffect, useState } from 'react';
import './AdminDashboard.css';

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [reservations, setReservations] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('jwt');

    fetch('http://localhost:5000/admin/users', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(setUsers);

    fetch('http://localhost:5000/admin/reservations', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(setReservations);
  }, []);

  return (
    <div className="admin-dashboard">
      <h2>Admin Nadzorna plošča</h2>

      <div className="dashboard-section">
        <h3>Uporabniki</h3>
        <ul>
          {users.map(u => (
            <li key={u.id}>
              {u.email} {u.is_admin && <strong>(admin)</strong>}
            </li>
          ))}
        </ul>
      </div>

      <div className="dashboard-section">
        <h3>Vse rezervacije</h3>
        <ul>
          {reservations.map(r => (
            <li key={r.id}>
              <strong>{r.user_email}</strong> → {r.plane_model} ({r.airport_name})<br />
              {new Date(r.start_time).toLocaleString()} – {new Date(r.end_time).toLocaleString()}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
