import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/auth/profile');
      const fetchedUser = res.data.user;
      fetchedUser.id = fetchedUser._id || fetchedUser.id;
      setUser(fetchedUser);
      localStorage.setItem('user', JSON.stringify(fetchedUser));
    } catch (err) {
      console.error('Error fetching profile', err);
      // If unauthorized, logout
      if (err.response?.status === 401) {
        logout();
      }
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        parsedUser.id = parsedUser._id || parsedUser.id;
        setUser(parsedUser);
      }
      // Always fetch latest profile to get wishlist and fresh data
      fetchProfile().finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
    const userObj = res.data.user;
    userObj.id = userObj._id || userObj.id;
    localStorage.setItem('token', res.data.token);
    localStorage.setItem('user', JSON.stringify(userObj));
    axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
    setUser(userObj);
  };

  const register = async (userData) => {
    await axios.post('http://localhost:5000/api/auth/register', userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  const updateProfileState = (updatedUser) => {
    updatedUser.id = updatedUser._id || updatedUser.id;
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading, fetchProfile, updateProfileState }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
