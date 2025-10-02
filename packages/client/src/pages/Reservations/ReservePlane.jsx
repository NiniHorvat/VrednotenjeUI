import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './ReservePlane.css';

export default function ReservePlane() {
  const [airports, setAirports] = useState([]);
  const [selectedAirport, setSelectedAirport] = useState('');
  const [planes, setPlanes] = useState([]);
  const [selectedPlane, setSelectedPlane] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [reservedSlots, setReservedSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const token = localStorage.getItem('jwt');
  const queryParams = new URLSearchParams(location.search);
  const preselectedAirportId = queryParams.get('airportId');

  useEffect(() => {
    fetch('http://localhost:5000/airports', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        const airportList = Array.isArray(data) ? data : [];
        setAirports(airportList);

        if (preselectedAirportId && !selectedAirport) {
          setSelectedAirport(preselectedAirportId);
          fetchPlanesByAirport(preselectedAirportId);
        }
      });
  }, [token]);

  const fetchPlanesByAirport = async (airportId) => {
    const res = await fetch(`http://localhost:5000/planes/by-airport/${airportId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    setPlanes(Array.isArray(data) ? data : []);
  };

  const handleAirportChange = async (e) => {
    const airportId = e.target.value;
    setSelectedAirport(airportId);
    setSelectedPlane(null);
    setPlanes([]);
    setAvailableSlots([]);
    setReservedSlots([]);
    setSelectedSlot(null);
    fetchPlanesByAirport(airportId);
  };

  const fetchAvailableSlots = async (planeId) => {
    setLoading(true);
    setSelectedPlane(planeId);
    setSelectedSlot(null);

    try {
      const res = await fetch(`http://localhost:5000/planes/${planeId}/available-slots`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setAvailableSlots(data.available || []);
      setReservedSlots(data.reserved || []);
    } catch {
      setAvailableSlots([]);
      setReservedSlots([]);
    }

    setLoading(false);
  };

  const handleSlotClick = (startTime) => {
    const start = new Date(startTime);
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    setSelectedSlot({ start_time: start.toISOString(), end_time: end.toISOString() });
  };

  const confirmReservation = async () => {
    const res = await fetch(`http://localhost:5000/planes/${selectedPlane}/reserve`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(selectedSlot)
    });

    if (res.ok) {
      alert('Rezervacija uspešna!');
      navigate('/my-reservations');
    } else {
      const error = await res.json();
      alert(`Napaka: ${error?.error || 'Rezervacija ni uspela.'}`);
    }
  };

  return (
    <div className="reserve-wrapper">
      <div className="reserve-card">
        <h2>Rezerviraj letalo</h2>

        <label htmlFor="airport-select">Izberi letališče:</label>
        <select
          id="airport-select"
          className="airport-select"
          value={selectedAirport}
          onChange={handleAirportChange}
        >
          <option value="">-- Izberi --</option>
          {airports.map(airport => (
            <option key={airport.id} value={airport.id}>
              {airport.name} ({airport.location})
            </option>
          ))}
        </select>

        {selectedAirport && (
          <>
            <div className="plane-list">
              {planes.length > 0 ? (
                planes.map(plane => (
                  <button
                    key={plane.id}
                    className={`plane-button ${selectedPlane === plane.id ? 'active' : ''}`}
                    onClick={() => fetchAvailableSlots(plane.id)}
                  >
                    {plane.model}
                  </button>
                ))
              ) : (
                <p style={{ marginTop: '1rem' }}>Ni letal za to letališče.</p>
              )}
            </div>

            {loading && <p>Nalaganje terminov...</p>}

            {!loading && selectedPlane && (
              <div className="slot-list">
                <h3>Današnji termini</h3>
                {availableSlots.length + reservedSlots.length === 0 ? (
                  <p>Ni terminov na voljo.</p>
                ) : (
                  <ul>
                    {[...availableSlots, ...reservedSlots]
                      .sort()
                      .map((startTime) => {
                        const start = new Date(startTime);
                        const end = new Date(start.getTime() + 60 * 60 * 1000);
                        const label = `${start.getHours()}:00 - ${end.getHours()}:00`;
                        const isAvailable = availableSlots.includes(startTime);
                        const isSelected = selectedSlot?.start_time === start.toISOString();

                        return (
                          <li key={startTime}>
                            <button
                              disabled={!isAvailable}
                              className={`slot-button ${isSelected ? 'selected' : ''} ${!isAvailable ? 'disabled' : ''}`}
                              onClick={() => isAvailable && handleSlotClick(startTime)}
                            >
                              {label}
                            </button>
                          </li>
                        );
                      })}
                  </ul>
                )}

                {selectedSlot && (
                  <div className="confirm-box">
                    <p>
                      Izbran termin:{' '}
                      {new Date(selectedSlot.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                      {new Date(selectedSlot.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    <button className="btn-primary" onClick={confirmReservation}>
                      Potrdi rezervacijo
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
