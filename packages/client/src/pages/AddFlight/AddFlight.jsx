import React, { useState, useEffect, useContext } from "react";
import './AddFlight.css';
import { UserContext } from '../../App';  // ali od koder koli dobiš currentUser

// Komponenta za modal obvestilo
function SuccessModal({ message, onClose }) {
  return (
    <div className="success-modal-overlay" onClick={onClose}>
      <div className="success-modal" onClick={e => e.stopPropagation()}>
        <p>{message}</p>
        <button className="btn-primary" onClick={onClose}>Zapri</button>
      </div>
    </div>
  );
}

function CreateFlight({ currentUser, handleSubmitFlight }) {
  const [departureTime, setDepartureTime] = useState("");
  const [arrivalTime, setArrivalTime] = useState("");
  const [plane, setPlane] = useState("");
  const [date, setDate] = useState("");
  const [passengers, setPassengers] = useState(1);

  const handleSubmit = (e) => {
    e.preventDefault();

    handleSubmitFlight({
      id: Date.now().toString(),
      departureTime,
      arrivalTime,
      pilot: currentUser?.name || "Nepoznan pilot",
      plane,
      date,
      passengers: Number(passengers),
    });

    // Počisti formo
    setDepartureTime("");
    setArrivalTime("");
    setPlane("");
    setDate("");
    setPassengers(1);
  };

  return (
    <div className="create-flight-page">
      <div className="create-flight-card">
        <h2>Dodaj nov let</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="departure-time">Ura vzlet ob:</label>
            <input
              id="departure-time"
              type="time"
              value={departureTime}
              onChange={e => setDepartureTime(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="arrival-time">Ura pristanek ob:</label>
            <input
              id="arrival-time"
              type="time"
              value={arrivalTime}
              onChange={e => setArrivalTime(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="plane">Letalo:</label>
            <input
              id="plane"
              type="text"
              value={plane}
              onChange={e => setPlane(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="date">Datum:</label>
            <input
              id="date"
              type="datetime-local"
              value={date}
              onChange={e => setDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="passengers">Število potnikov:</label>
            <input
              id="passengers"
              type="number"
              min="1"
              value={passengers}
              onChange={e => setPassengers(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-primary">Dodaj let</button>
        </form>
      </div>
    </div>
  );
}

function AddFlight() {
  const currentUser = useContext(UserContext);
  const [flights, setFlights] = useState([]);

  // Dodano za prikaz obvestila
  const [message, setMessage] = useState("");

  // Ključ za localStorage (lahko tudi po user IDju)
 const storageKey = `flights_${currentUser?.id || "guest"}`;


  useEffect(() => {
    const savedFlights = localStorage.getItem(storageKey);
    if (savedFlights) {
      setFlights(JSON.parse(savedFlights));
    }
  }, [storageKey]);

  const handleSubmitFlight = (flight) => {
    const updatedFlights = [...flights, flight];
    setFlights(updatedFlights);
    localStorage.setItem(storageKey, JSON.stringify(updatedFlights));

    setMessage("Let je bil uspešno ustvarjen!");

    // Po 3 sekundah izbriši sporočilo
    setTimeout(() => setMessage(""), 3000);
  };

  return (
    <div>
      <CreateFlight currentUser={currentUser} handleSubmitFlight={handleSubmitFlight} />
      
      {/* Modal za uspeh */}
      {message && <SuccessModal message={message} onClose={() => setMessage("")} />}

      <h3>Seznam letov</h3>
      {flights.length === 0 ? (
        <p>Ni shranjenih letov.</p>
      ) : (
        <ul>
          {flights.map(flight => (
            <li key={flight.id}>
              <strong>Pilot:</strong> {flight.pilot}, 
              <strong> Letalo:</strong> {flight.plane}, 
              <strong> Vzlet ob:</strong> {flight.departureTime}, 
              <strong> Pristanek ob:</strong> {flight.arrivalTime}, 
              <strong> Datum:</strong> {new Date(flight.date).toLocaleString()}, 
              <strong> Potniki:</strong> {flight.passengers}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
export default AddFlight;
