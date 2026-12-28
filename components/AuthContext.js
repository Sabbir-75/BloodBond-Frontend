// BloodBond Frontend - login state (Auth Context)
// Keeps the logged-in user in memory for the whole website.
// Token + user are saved in the browser (localStorage) at login, removed at logout.

'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { clearToken, getSavedUser, getToken, saveToken, saveUser, updateSavedUser } from '@/lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  // On first load, read the saved login (if any).
  useEffect(() => {
    if (getToken()) {
      setUser(getSavedUser());
    }
    setReady(true);
  }, []);

  // Called after a successful login: save token + user, update state.
  // remember=false ("Keep me signed in" unchecked) keeps the login only
  // for this browser tab (sessionStorage).
  function login(token, userData, remember = true) {
    saveToken(token, remember);
    saveUser(userData, remember);
    setUser(userData);
  }

  // When the user's info changes (name / photo): update saved copy + state.
  // A new photo / name shows in the navbar right away, no re-login needed.
  function updateUser(newData) {
    setUser((prev) => {
      const merged = { ...(prev || {}), ...newData };
      updateSavedUser(merged);
      return merged;
    });
  }

  // Logout: remove token + user, go back to guest state.
  function logout() {
    clearToken();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, ready, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

// Easy access in any page: const { user, login, logout, updateUser } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
