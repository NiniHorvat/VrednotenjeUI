import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function OAuthSuccess() {
  const navigate = useNavigate();
  const { search } = useLocation();

useEffect(() => {
    const token = new URLSearchParams(search).get('token');
    if (token) {
     console.log('JWT:', token);
      localStorage.setItem('jwt', token);
      navigate('/');
    } else {
      navigate('/login');
    }
  }, [search, navigate]);

  return <p>Logging you in…</p>;
}
