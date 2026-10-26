import { createContext, useContext, useState, useEffect } from 'react';
import { useToast } from './ToastContext';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const API_URL = `${import.meta.env.VITE_API_URL || '/api'}/auth`;

  const safeJsonParse = async (response, fallbackMsg = 'Request failed') => {
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      return await response.json();
    }
    if (!response.ok) {
      if (response.status === 502 || response.status === 504) {
        throw new Error('Backend server is temporarily down (502 Bad Gateway). Please ensure the API server is running.');
      }
      throw new Error(`Server error (${response.status}). Please try again later.`);
    }
    throw new Error(fallbackMsg);
  };

  useEffect(() => {
    // Load auth from sessionStorage on startup
    const storedUser = sessionStorage.getItem('userInfo');
    const storedToken = sessionStorage.getItem('userToken');

    if (storedUser && storedToken) {
      try {
        const parsed = JSON.parse(storedUser);
        setUser(parsed);
        setToken(storedToken);

        // Background sync to ensure latest profile data (like mobile number) is populated
        fetch(`${API_URL}/profile`, {
          headers: { Authorization: `Bearer ${storedToken}` }
        })
          .then(res => res.ok && (res.headers.get('content-type') || '').includes('application/json') ? res.json() : null)
          .then(profile => {
            if (profile) {
              setUser(prev => {
                const merged = { ...(prev || {}), ...profile };
                sessionStorage.setItem('userInfo', JSON.stringify(merged));
                return merged;
              });
            }
          })
          .catch(() => {});
      } catch (e) {
        console.error('Error restoring session:', e);
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await safeJsonParse(response, 'Login failed');

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      setUser(data);
      setToken(data.token);
      sessionStorage.setItem('userInfo', JSON.stringify(data));
      sessionStorage.setItem('userToken', data.token);

      return { success: true, data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const sendRegistrationOtp = async (name, email, password, phone) => {
    try {
      const response = await fetch(`${API_URL}/send-registration-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, phone }),
      });

      const data = await safeJsonParse(response, 'OTP not sent. Please try again.');
      if (!response.ok) {
        throw new Error(data.message || 'OTP not sent. Please try again.');
      }

      return { success: true, data, devOtp: data.devOtp };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const verifyRegistrationOtp = async (phone, otp) => {
    try {
      const response = await fetch(`${API_URL}/verify-registration-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp }),
      });

      const data = await safeJsonParse(response, 'OTP verification failed');
      if (!response.ok) {
        throw new Error(data.message || 'OTP verification failed');
      }

      setUser(data);
      setToken(data.token);
      sessionStorage.setItem('userInfo', JSON.stringify(data));
      sessionStorage.setItem('userToken', data.token);

      return { success: true, data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const resendRegistrationOtp = async (phone) => {
    try {
      const response = await fetch(`${API_URL}/resend-registration-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });

      const data = await safeJsonParse(response, 'OTP not sent. Please try again.');
      if (!response.ok) {
        throw new Error(data.message || 'OTP not sent. Please try again.');
      }

      return { success: true, data, devOtp: data.devOtp };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const register = async (name, email, password, phone) => {
    try {
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, phone }),
      });

      const data = await safeJsonParse(response, 'Registration failed');

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      setUser(data);
      setToken(data.token);
      sessionStorage.setItem('userInfo', JSON.stringify(data));
      sessionStorage.setItem('userToken', data.token);

      return { success: true, data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const deactivateAccount = async () => {
    try {
      const response = await fetch(`${API_URL}/deactivate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
      });

      const data = await safeJsonParse(response, 'Deactivation failed');

      if (!response.ok) {
        throw new Error(data.message || 'Deactivation failed');
      }

      logout();
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const updateProfile = async ({ name, phone, password }) => {
    try {
      const response = await fetch(`${API_URL}/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name, phone, password }),
      });

      const data = await safeJsonParse(response, 'Failed to update profile');
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update profile');
      }

      setUser(prev => {
        const merged = { ...(prev || {}), ...data };
        sessionStorage.setItem('userInfo', JSON.stringify(merged));
        return merged;
      });

      return { success: true, data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    sessionStorage.removeItem('userInfo');
    sessionStorage.removeItem('userToken');
    showToast('Logged out successfully', 'cart');
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      token, 
      loading, 
      login, 
      register, 
      sendRegistrationOtp, 
      verifyRegistrationOtp, 
      resendRegistrationOtp, 
      updateProfile, 
      logout, 
      deactivateAccount 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
