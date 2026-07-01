import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ProtectedRoute({ children }) {
  const navigate = useNavigate();
  const isLoggedIn = sessionStorage.getItem('vaultx_logged_in');
  const hasUser = localStorage.getItem('vaultx_user');

  useEffect(() => {
    if (!isLoggedIn || !hasUser) navigate('/login');
  }, [isLoggedIn, hasUser, navigate]);

  if (!isLoggedIn || !hasUser) return null;
  return children;
}
