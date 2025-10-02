import React, { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';

import Navbar         from './components/Navbar';
import Home           from './pages/Home/Home';
import Login          from './pages/Login/Login';
import Register       from './pages/Register/Register';
import OAuthSuccess from './pages/OAuthSucess';
import ProtectedRoute from './components/ProtectedRoute';



import EventsList     from './pages/Events/EventsList';
import CreateEvent    from './pages/Events/CreateEvent';

import AddFlight from './pages/AddFlight/AddFlight';
import FlightLog from './pages/AddFlight/FlightLog';

import ReservePlane from './pages/Reservations/ReservePlane';
import UserReservations from './pages/Reservations/UserReservations';
import AddAirport from './pages/Admin/AddAirport';
import AddPlane from './pages/Admin/AddPlane';
import AdminDashboard from './pages/Admin/AdminDashboard';


import { fetchMe }    from './services/user';

export const UserContext = React.createContext(null);

export default function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetchMe()
      .then(setUser)
      .catch(() => setUser(null));
  }, []);

  



  
  return (
    <UserContext.Provider value={user}>
      {/* No BrowserRouter here—only one at your index.js entrypoint */}
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/oauth-success" element={<OAuthSuccess />} />

        <Route
          path="/events"
          element={
            <ProtectedRoute>
              <EventsList />
            </ProtectedRoute>
          }
        />

        <Route
          path="/events/new"
          element={
            <ProtectedRoute>
              {user?.is_admin
                ? <CreateEvent />
                : <div style={{ padding: '1rem' }}>Forbidden</div>
              }
            </ProtectedRoute>
          }
        />
        <Route
          path="/reserve"
          element={
            <ProtectedRoute>
              <ReservePlane />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-reservations"
          element={
            <ProtectedRoute>
              <UserReservations />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              {user?.is_admin ? <AdminDashboard /> : <div style={{ padding: '1rem' }}>Forbidden</div>}
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/add-airport"
          element={
            <ProtectedRoute>
              {user?.is_admin ? <AddAirport /> : <div style={{ padding: '1rem' }}>Forbidden</div>}
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/add-plane"
          element={
            <ProtectedRoute>
              {user?.is_admin ? <AddPlane /> : <div style={{ padding: '1rem' }}>Forbidden</div>}
            </ProtectedRoute>
          }
        />

        <Route
  path="/add-flight"
  element={
    <ProtectedRoute>
      <AddFlight />
    </ProtectedRoute>
  }
/>

<Route
  path="/dnevnik"
  element={
    <ProtectedRoute>
      <FlightLog />
    </ProtectedRoute>
  }
/>


      </Routes>
    </UserContext.Provider>
  );
}
