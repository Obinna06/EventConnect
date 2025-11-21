import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BACKEND_URL } from '../config.js';


export default function OauthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    // token is returned in hash: #token=...
    const hash = window.location.hash || '';
    const match = hash.match(/token=([^&]+)/);
    if (match && match[1]) {
      const token = decodeURIComponent(match[1]);
      localStorage.setItem('token', token);
      // optionally fetch /api/auth/me to get user profile and persist
      fetch(`${BACKEND_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(r => r.ok ? r.json() : null)
        .then(data => {
          const user = data?.user ?? data;
          if (user) localStorage.setItem('user', JSON.stringify(user));
          navigate('/dashboard', { replace: true });
        }).catch(() => navigate('/dashboard', { replace: true }));
    } else {
      navigate('/login', { replace: true });
    }
  }, [navigate]);

  return <div>Signing in...</div>;
}