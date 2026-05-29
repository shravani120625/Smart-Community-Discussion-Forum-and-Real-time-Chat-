import React, { createContext, useState, useEffect, useContext } from 'react';
import { authAPI } from '../services/api';
import { connectSocket, disconnectSocket } from '../sockets/socket';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Authenticate user on page load/refresh
  useEffect(() => {
    const bootstrapAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await authAPI.getMe();
          setUser(res.data.user);
          // Authenticate websocket connection
          connectSocket(token);
        } catch (err) {
          console.error('Failed to verify token:', err);
          localStorage.removeItem('token');
          setUser(null);
        }
      }
      setLoading(false);
    };

    bootstrapAuth();

    // Clean up sockets on unmount
    return () => disconnectSocket();
  }, []);

  // Register User
  const register = async (username, email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await authAPI.register({ username, email, password });
      const { token, user: userProfile } = res.data;
      localStorage.setItem('token', token);
      setUser(userProfile);
      connectSocket(token);
      setLoading(false);
      return { success: true };
    } catch (err) {
      const errMsg = err.response?.data?.error || 'Registration failed';
      setError(errMsg);
      setLoading(false);
      return { success: false, error: errMsg };
    }
  };

  // Login User
  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await authAPI.login({ email, password });
      const { token, user: userProfile } = res.data;
      localStorage.setItem('token', token);
      setUser(userProfile);
      connectSocket(token);
      setLoading(false);
      return { success: true };
    } catch (err) {
      const errMsg = err.response?.data?.error || 'Login failed';
      setError(errMsg);
      setLoading(false);
      return { success: false, error: errMsg };
    }
  };

  // Logout User
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    disconnectSocket();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        register,
        logout,
        setUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
