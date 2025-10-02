import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './AddAirport.css'; // ponovno uporabimo isti stil

export default function AddPlane() {
  const [model, setModel] = useState('');
  const [capacity, setCapacity] = useState('');
  const [airportId, setAirportId] = useState('');
  const [airports, setAirports] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchAirports = async () => {
      const res = await fetch('http://localhost:5000/airports');
      const data = await res.json();
      setAirports(data);
    };
    fetchAirports();
  }, []);

  const handleSubmit = async e => {
    e.preventDefault();
    const token = localStorage.getItem('jwt');
    const res = await fetch('http://localhost:5000/planes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        model,
        capacity: Number(capacity),
        airport_id: Number(airportId)
      })
    });

    if (res.ok) {
      alert('Letalo uspešno dodano!');
      navigate('/admin');
    } else {
      alert('Napaka pri dodajanju letala.');
    }
  };

  return (
    <div className="form-wrapper">
      <div className="form-card">
        <h2>Dodaj novo letalo</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Model letala</label>
            <input
              type="text"
              value={model}
              onChange={e => setModel(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Kapaciteta</label>
            <input
              type="number"
              value={capacity}
              onChange={e => setCapacity(e.target.value)}
              required
              min="1"
            />
          </div>

          <div className="form-group">
            <label>Letališče</label>
            <select
              value={airportId}
              onChange={e => setAirportId(e.target.value)}
              required
            >
              <option value="">Izberi letališče</option>
              {airports.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.location})
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn-primary">
            Dodaj
          </button>
        </form>
      </div>
    </div>
  );
}
