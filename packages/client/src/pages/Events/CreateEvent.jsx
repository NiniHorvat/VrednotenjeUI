import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './CreateEvent.css';

export default function CreateEvent() {
  const [title, setTitle] = useState('');
  const [desc, setDesc]   = useState('');
  const [date, setDate]   = useState('');
  const navigate          = useNavigate();

  const handleSubmit = async e => {
    e.preventDefault();
    const token = localStorage.getItem('jwt');
    await fetch('http://localhost:5000/events', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ title, description: desc, starts_at: date })
    });
    alert('Event created!');
    navigate('/events');
  };

  return (
    <div className="create-event-page">
      <div className="create-event-card">
        <h2>Create New Event</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="evt-title">Title</label>
            <input
              id="evt-title"
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="evt-desc">Description</label>
            <textarea
              id="evt-desc"
              rows="4"
              value={desc}
              onChange={e => setDesc(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="evt-date">Date &amp; Time</label>
            <input
              id="evt-date"
              type="datetime-local"
              value={date}
              onChange={e => setDate(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-primary">
            Create Event
          </button>
        </form>
      </div>
    </div>
  );
}
