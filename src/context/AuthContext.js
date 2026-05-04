import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in
    const checkLogin = async () => {
      try {
        const loggedInUser = await AsyncStorage.getItem('@loggedInUser');
        if (loggedInUser) {
          setUser(JSON.parse(loggedInUser));
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    checkLogin();
  }, []);

  const login = async (email, password) => {
    try {
      const usersData = await AsyncStorage.getItem('@users');
      const users = usersData ? JSON.parse(usersData) : [];
      
      const foundUser = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
      
      if (foundUser) {
        // Hide password in active session state
        const sessionUser = { email: foundUser.email };
        setUser(sessionUser);
        await AsyncStorage.setItem('@loggedInUser', JSON.stringify(sessionUser));
        return { success: true };
      } else {
        return { success: false, message: 'Invalid email or password' };
      }
    } catch (e) {
      return { success: false, message: 'An error occurred during login' };
    }
  };

  const signup = async (email, password) => {
    try {
      const usersData = await AsyncStorage.getItem('@users');
      const users = usersData ? JSON.parse(usersData) : [];
      
      if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
        return { success: false, message: 'Email already exists' };
      }
      
      users.push({ email, password });
      await AsyncStorage.setItem('@users', JSON.stringify(users));
      return { success: true };
    } catch (e) {
      return { success: false, message: 'An error occurred during signup' };
    }
  };

  const logout = async () => {
    setUser(null);
    await AsyncStorage.removeItem('@loggedInUser');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
