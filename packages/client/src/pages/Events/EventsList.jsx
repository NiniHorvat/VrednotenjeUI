// src/pages/Events/EventsList.jsx
import React, { useEffect, useState, useContext } from 'react';
import { getToken } from '../../services/auth';
import { UserContext } from '../../App';
import './EventsList.css';

export default function EventsList() {
  const user = useContext(UserContext);
  const [events, setEvents]     = useState(null);
  const [error, setError]       = useState(null);
  const [addEmail, setAddEmail] = useState({});
  const token                   = getToken();

  useEffect(() => {
    fetch('http://localhost:5000/events', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.ok ? res.json() : Promise.reject('Failed to fetch'))
      .then(setEvents)
      .catch(err => setError(err));
  }, [token]);

  const register = async id => {
    await fetch(`http://localhost:5000/events/${id}/register`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    });
    setEvents(evts =>
      evts.map(e =>
        e.id === id ? { ...e, registered: true } : e
      )
    );
  };

  const removeAttendee = async (eventId, userId) => {
    await fetch(`http://localhost:5000/events/${eventId}/registrations/${userId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    setEvents(evts =>
      evts.map(e => {
        if (e.id !== eventId) return e;
        return {
          ...e,
          registrants: e.registrants.filter(u => u.id !== userId)
        };
      })
    );
  };

  const addAttendee = async eventId => {
    const email = addEmail[eventId];
    if (!email) return;
    const res = await fetch(`http://localhost:5000/events/${eventId}/registrations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ email })
    });
    if (res.ok) {
      const userObj = await res.json(); // { id, email }
      setEvents(evts =>
        evts.map(e => {
          if (e.id !== eventId) return e;
          return {
            ...e,
            registrants: [...(e.registrants||[]), userObj]
          };
        })
      );
      setAddEmail(a => ({ ...a, [eventId]: '' }));
    } else {
      alert('Could not add attendee');
    }
  };

  if (error) return <p className="events-list__error">Error: {error}</p>;
  if (!events) return <p className="events-list__loading">Loading events…</p>;

  return (
    <div className="events-list">
      {events.length === 0 ? (
        <p className="events-list__empty">No events at this time.</p>
      ) : events.map(e => (
        <div key={e.id} className="event-card">
          <h3 className="event-card__title">{e.title}</h3>
          <p className="event-card__time">
            {new Date(e.starts_at).toLocaleString()}
          </p>
          {e.description && (
            <p className="event-card__desc">{e.description}</p>
          )}

          {e.registered ? (
            <button className="event-card__btn" disabled>
              Registered
            </button>
          ) : (
            <button
              className="event-card__btn"
              onClick={() => register(e.id)}
            >
              Sign Up
            </button>
          )}

          {user?.is_admin && (
            <div className="event-card__admin">
              <strong>Attendees:</strong>
              <ul className="event-card__admin-list">
                {(e.registrants||[]).map(u => (
                  <li key={u.id}>
                    {u.email}
                    <button
                      className="event-card__remove-btn"
                      onClick={() => removeAttendee(e.id, u.id)}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
              <div className="event-card__add">
                <input
                  type="email"
                  placeholder="user@example.com"
                  value={addEmail[e.id]||''}
                  onChange={ev => 
                    setAddEmail(a => ({ ...a, [e.id]: ev.target.value }))
                  }
                />
                <button
                  className="event-card__add-btn"
                  onClick={() => addAttendee(e.id)}
                >
                  Add
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
