import React, { useEffect, useState } from 'react';
import './UserReservations.css';

export default function UserReservations() {
  const [reservations, setReservations] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('jwt');
    fetch('http://localhost:5000/me/reservations', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(res => res.json())
      .then(setReservations);
  }, []);

  const cancelReservation = async (id) => {
    const token = localStorage.getItem('jwt');
    const res = await fetch(`http://localhost:5000/me/reservations/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (res.ok) {
      alert('Rezervacija preklicana');
      setReservations(reservations.filter(r => r.reservation_id !== id));
    } else {
      alert('Napaka pri preklicu');
    }
  };

  return (
    <div className="reservation-list">
      <h2>Moje rezervacije</h2>
      {reservations.length === 0 ? (
        <p>Ni aktivnih rezervacij.</p>
      ) : (
        <ul>
          {reservations.map(r => (
            <li key={r.reservation_id} className="reservation-item">
              <strong>{r.plane_model}</strong> ({r.airport_name}, {r.location})<br />
              Od: {new Date(r.start_time).toLocaleString()}<br />
              Do: {new Date(r.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}<br />
              <button onClick={() => cancelReservation(r.reservation_id)}>Prekliči</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
