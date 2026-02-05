import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

const USERS_KEY = 'ladridos_users';
const CURRENT_USER_KEY = 'ladridos_current_user';

function loadJson(key, fallback) {
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) : fallback;
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => loadJson(CURRENT_USER_KEY, null));
  const [users, setUsers] = useState(() => loadJson(USERS_KEY, []));

  useEffect(() => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser));
  }, [currentUser]);

  function register(name, email, password) {
    const existingUser = users.find(user => user.email === email);
    if (existingUser) {
      throw new Error('El correo ya está registrado.');
    }
    const newUser = { id: Date.now().toString(), name, email, password }; // Password should be hashed in a real app
    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
  }

  function login(email, password) {
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) {
      throw new Error('Correo o clave incorrectos.');
    }
    setCurrentUser(user);
  }

  function logout() {
    setCurrentUser(null);
  }

  const value = {
    currentUser,
    login,
    logout,
    register,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
