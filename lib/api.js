// BloodBond Frontend - API helper
// Every call to the backend (Step 2, http://localhost:5000/api) goes through here.
// The JWT token (after login) is sent automatically in the Authorization header.

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Get the saved token from the browser. Empty string = not logged in.
// "Keep me signed in" logins live in localStorage (survive browser close);
// other logins live in sessionStorage (gone when the tab closes).
export function getToken() {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem('bloodbond_token') || sessionStorage.getItem('bloodbond_token') || '';
}

// Save the token on login. remember=true -> localStorage, false -> sessionStorage.
export function saveToken(token, remember = true) {
  const store = remember ? localStorage : sessionStorage;
  const other = remember ? sessionStorage : localStorage;
  store.setItem('bloodbond_token', token);
  other.removeItem('bloodbond_token');
}

// Remove token + user from both storages (logout).
export function clearToken() {
  localStorage.removeItem('bloodbond_token');
  localStorage.removeItem('bloodbond_user');
  sessionStorage.removeItem('bloodbond_token');
  sessionStorage.removeItem('bloodbond_user');
}

// Read the logged-in user saved at login time.
export function getSavedUser() {
  if (typeof window === 'undefined') return null;
  try {
    return JSON.parse(
      localStorage.getItem('bloodbond_user') || sessionStorage.getItem('bloodbond_user') || 'null'
    );
  } catch {
    return null;
  }
}

// Save the user next to the token (same storage as the login chose).
export function saveUser(userData, remember = true) {
  const store = remember ? localStorage : sessionStorage;
  const other = remember ? sessionStorage : localStorage;
  store.setItem('bloodbond_user', JSON.stringify(userData));
  other.removeItem('bloodbond_user');
}

// Update the saved user in whichever storage the login used.
export function updateSavedUser(userData) {
  if (sessionStorage.getItem('bloodbond_user') && !localStorage.getItem('bloodbond_user')) {
    sessionStorage.setItem('bloodbond_user', JSON.stringify(userData));
  } else {
    localStorage.setItem('bloodbond_user', JSON.stringify(userData));
  }
}

// One fetch call. path = '/donors/available', options = { method: 'POST', body: {...} }
// Returns the JSON answer. If the backend says error, throws an Error with its message.
export async function apiFetch(path, options = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = 'Bearer ' + token;

  const res = await fetch(API_URL + path, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    throw new Error((data && data.message) || 'Something went wrong. Please try again.');
  }
  return data;
}

// Blood groups used in every form.
export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

export const OCCUPATIONS = ['Student', 'Job', 'Business', 'Doctor', 'Teacher', 'Worker', 'Other'];
