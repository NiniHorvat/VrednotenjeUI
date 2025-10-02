import React, { useState, useEffect, useContext } from "react";
import './FlightLog.css';
import { UserContext } from '../../App';

function FlightLog() {
  const currentUser = useContext(UserContext);
  const [flights, setFlights] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    departureTime: "",
    arrivalTime: "",
    plane: "",
    date: "",
    passengers: 1,
  });

  const storageKey = `flights_${currentUser?.id || "guest"}`;

  useEffect(() => {
    const savedFlights = localStorage.getItem(storageKey);
    if (savedFlights) {
      setFlights(JSON.parse(savedFlights));
    }
  }, [storageKey]);

  // Brisanje leta
  const handleDelete = (id) => {
    if(window.confirm("Ste prepričani, da želite izbrisati ta let?")) {
      const updatedFlights = flights.filter(flight => flight.id !== id);
      setFlights(updatedFlights);
      localStorage.setItem(storageKey, JSON.stringify(updatedFlights));
    }
  };

  // Začni urejati
  const handleEdit = (flight) => {
    setEditingId(flight.id);
    setEditForm({
      departureTime: flight.departureTime,
      arrivalTime: flight.arrivalTime,
      plane: flight.plane,
      date: flight.date,
      passengers: flight.passengers,
    });
  };

  // Spremeni vrednosti urejanja
  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({
      ...prev,
      [name]: name === "passengers" ? Number(value) : value,
    }));
  };

  // Shrani urejeno
  const handleSave = (id) => {
    const updatedFlights = flights.map(flight =>
      flight.id === id ? { ...flight, ...editForm } : flight
    );
    setFlights(updatedFlights);
    localStorage.setItem(storageKey, JSON.stringify(updatedFlights));
    setEditingId(null);
  };

  // Prekini urejanje
  const handleCancel = () => {
    setEditingId(null);
  };

  return (
    <div className="flight-log-page">
      <div className="flight-log-card">
        <h2>Dnevnik poletov</h2>
        {flights.length === 0 ? (
          <p>Ni shranjenih letov.</p>
        ) : (
          <table className="flight-table">
            <thead>
              <tr>
                <th>Pilot</th>
                <th>Letalo</th>
                <th>Vzlet ob</th>
                <th>Pristanek ob</th>
                <th>Datum</th>
                <th>Potniki</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {flights.map(flight => (
                <tr key={flight.id}>
                  {editingId === flight.id ? (
                    <>
                      <td>{flight.pilot}</td>
                      <td>
                        <input
                          type="text"
                          name="plane"
                          value={editForm.plane}
                          onChange={handleChange}
                          required
                        />
                      </td>
                      <td>
                        <input
                          type="time"
                          name="departureTime"
                          value={editForm.departureTime}
                          onChange={handleChange}
                          required
                        />
                      </td>
                      <td>
                        <input
                          type="time"
                          name="arrivalTime"
                          value={editForm.arrivalTime}
                          onChange={handleChange}
                          required
                        />
                      </td>
                      <td>
                        <input
                          type="datetime-local"
                          name="date"
                          value={editForm.date}
                          onChange={handleChange}
                          required
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          name="passengers"
                          min="1"
                          value={editForm.passengers}
                          onChange={handleChange}
                          required
                        />
                      </td>
                      <td className="edit-buttons">
                        <button
                          onClick={() => handleSave(flight.id)}
                          className="btn-primary"
                        >
                          Shrani
                        </button>
                        <button
                          onClick={handleCancel}
                          className="btn-secondary"
                        >
                          Prekliči
                        </button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td>{flight.pilot}</td>
                      <td>{flight.plane}</td>
                      <td>{flight.departureTime}</td>
                      <td>{flight.arrivalTime}</td>
                      <td>{new Date(flight.date).toLocaleString()}</td>
                      <td>{flight.passengers}</td>
                  <td>
  <div className="action-buttons">
    <button onClick={() => handleEdit(flight)} className="btn-primary">Uredi</button>
    <button onClick={() => handleDelete(flight.id)} className="btn-danger">Izbriši</button>
  </div>
</td>

                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default FlightLog;
