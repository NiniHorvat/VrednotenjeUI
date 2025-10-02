import React, { useState, useEffect, useContext } from 'react';
import { UserContext } from '../../App'; // prilagodi pot do UserContext
import { getToken } from '../../services/auth';
import './FlightsList.css'; // če želiš, lahko dodaš stil

export default function FlightsList() {
  const user = useContext(UserContext); // trenutno prijavljen uporabnik
  const [flights, setFlights] = useState([]);
  const [editingFlight, setEditingFlight] = useState(null);
  const [formData, setFormData] = useState({
    departureTime: '',
    arrivalTime: '',
    plane: '',
    date: '',
    passengers: 1,
  });

  const storageKey = `flights_${user?.id || 'guest'}`;

  // Naloži lete iz localStorage, ko se spremeni uporabnik
  useEffect(() => {
    if (!user) return;
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      setFlights(JSON.parse(saved));
    } else {
      setFlights([]);
    }
    // Resetiraj formo in urejanje ob menjavi uporabnika
    setEditingFlight(null);
    setFormData({
      departureTime: '',
      arrivalTime: '',
      plane: '',
      date: '',
      passengers: 1,
    });
  }, [user]);

  // Shrani lete v localStorage in stanje
  const saveFlights = (newFlights) => {
    setFlights(newFlights);
    localStorage.setItem(storageKey, JSON.stringify(newFlights));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((data) => ({
      ...data,
      [name]: name === 'passengers' ? Number(value) : value,
    }));
  };

  const startAdd = () => {
    setEditingFlight(null);
    setFormData({
      departureTime: '',
      arrivalTime: '',
      plane: '',
      date: '',
      passengers: 1,
    });
  };

  const startEdit = (flight) => {
    setEditingFlight(flight.id);
    setFormData({
      departureTime: flight.departureTime,
      arrivalTime: flight.arrivalTime,
      plane: flight.plane,
      date: flight.date,
      passengers: flight.passengers,
    });
  };

  const cancelEdit = () => {
    startAdd();
  };

  const addFlight = () => {
    if (!user) {
      alert("Za dodajanje letov se moraš prijaviti.");
      return;
    }
    const newFlight = {
      id: Date.now().toString(),
      pilot: user.name,
      ...formData,
    };
    saveFlights([...flights, newFlight]);
    startAdd();
  };

  const saveEdit = () => {
    if (!user) {
      alert("Za urejanje letov se moraš prijaviti.");
      return;
    }
    const updatedFlights = flights.map((f) =>
      f.id === editingFlight ? { ...formData, id: editingFlight, pilot: user.name } : f
    );
    saveFlights(updatedFlights);
    startAdd();
  };

  const deleteFlight = (id) => {
    if (window.confirm("Ste prepričani, da želite izbrisati ta let?")) {
      const filtered = flights.filter((f) => f.id !== id);
      saveFlights(filtered);
    }
  };

  return (
    <div style={{ maxWidth: 600, margin: '2rem auto', fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif' }}>
      <h2>Dnevnik letov uporabnika: {user?.name || 'Gost'}</h2>

      <div style={{ marginBottom: '2rem', padding: '1rem', border: '1px solid #ccc', borderRadius: 8 }}>
        <h3>{editingFlight ? 'Uredi let' : 'Dodaj nov let'}</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <label>
            Ura vzlet ob:
            <input
              type="time"
              name="departureTime"
              value={formData.departureTime}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Ura pristanek ob:
            <input
              type="time"
              name="arrivalTime"
              value={formData.arrivalTime}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Letalo:
            <input
              type="text"
              name="plane"
              value={formData.plane}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Datum in čas:
            <input
              type="datetime-local"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Število potnikov:
            <input
              type="number"
              name="passengers"
              min="1"
              value={formData.passengers}
              onChange={handleChange}
              required
            />
          </label>

          <div style={{ marginTop: 10 }}>
            {editingFlight ? (
              <>
                <button onClick={saveEdit} style={{ marginRight: 10 }}>
                  Shrani spremembe
                </button>
                <button onClick={cancelEdit}>Prekliči</button>
              </>
            ) : (
              <button onClick={addFlight}>Dodaj let</button>
            )}
          </div>
        </div>
      </div>

      {flights.length === 0 ? (
        <p>Ni letov za prikaz.</p>
      ) : (
        <ul style={{ listStyle: 'none', paddingLeft: 0 }}>
          {flights.map((flight) => (
            <li key={flight.id} style={{ padding: '1rem', borderBottom: '1px solid #ccc' }}>
              <div>
                <strong>Vzlet ob:</strong> {flight.departureTime}
              </div>
              <div>
                <strong>Pristanek ob:</strong> {flight.arrivalTime}
              </div>
              <div>
                <strong>Pilot:</strong> {flight.pilot}
              </div>
              <div>
                <strong>Letalo:</strong> {flight.plane}
              </div>
              <div>
                <strong>Datum:</strong> {new Date(flight.date).toLocaleString()}
              </div>
              <div>
                <strong>Število potnikov:</strong> {flight.passengers}
              </div>
              <button onClick={() => startEdit(flight)} style={{ marginRight: 10 }}>
                Uredi
              </button>
              <button onClick={() => deleteFlight(flight.id)}>Izbriši</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
