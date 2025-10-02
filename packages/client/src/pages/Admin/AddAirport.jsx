import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './AddAirport.css';

export default function AddAirport() {
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async e => {
    e.preventDefault();
    const token = localStorage.getItem('jwt');
    const res = await fetch('http://localhost:5000/airports', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ name, location })
    });

    if (res.ok) {
      alert('Letališče uspešno dodano!');
      navigate('/admin');
    } else {
      alert('Napaka pri dodajanju letališča.');
    }
  };

  return (
    <div className="form-wrapper">
      <div className="form-card">
        <h2>Dodaj novo letališče</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Ime letališča</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Lokacija</label>
            <input
              type="text"
              value={location}
              onChange={e => setLocation(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-primary">
            Dodaj
          </button>
        </form>
      </div>
    </div>
  );
}
