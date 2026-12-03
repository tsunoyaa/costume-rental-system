import React, { createContext, useState, useEffect } from 'react';
import { socket } from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    return JSON.parse(localStorage.getItem('userInfo') || 'null');
  });

  useEffect(() => {
    if (user) {
      socket.connect();
      socket.emit('join_user_room', user._id);
      if (user.role === 'customer') {
        socket.emit('join_chat_room', user._id);
      }
    } else {
      socket.disconnect();
    }
  }, [user]);

  const login = (userData) => {
    localStorage.setItem('userInfo', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('userInfo');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
