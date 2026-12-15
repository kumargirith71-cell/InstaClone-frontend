import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { authService } from '../services/api';

export const OAuth2RedirectHandler = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login, showToast } = useApp();

  useEffect(() => {
    const token = searchParams.get('token');

    if (token) {
      // Fetch authenticated user profile
      authService.getMe()
        .then((res) => {
          if (res.data) {
            login(token, res.data);
            showToast(`Logged in successfully via Google! 👋`);
          } else {
            login(token);
          }
        })
        .catch((err) => {
          console.error("Failed to load user profile after OAuth2:", err);
          login(token);
        })
        .finally(() => {
          navigate('/', { replace: true });
        });
    } else {
      showToast("Google login failed or was cancelled.");
      navigate('/login', { replace: true });
    }
  }, [searchParams, navigate, login, showToast]);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        backgroundColor: 'var(--bg-primary)',
        color: 'var(--text-primary)',
      }}
    >
      <div className="spinner-border text-primary" role="status" style={{ width: '40px', height: '40px' }}>
        <span className="visually-hidden">Loading...</span>
      </div>
      <p style={{ marginTop: '16px', fontSize: '14px', color: 'var(--text-muted)' }}>
        Authenticating with Google...
      </p>
    </div>
  );
};

export default OAuth2RedirectHandler;
