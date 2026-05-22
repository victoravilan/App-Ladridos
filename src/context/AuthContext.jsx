import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

const USERS_KEY = 'ladridos_users';
const CURRENT_USER_KEY = 'ladridos_current_user';

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    const data = loadJson(CURRENT_USER_KEY, null);
    return (typeof data === 'object' && data !== null) || data === null ? data : null;
  });
  const [users, setUsers] = useState(() => {
    const data = loadJson(USERS_KEY, []);
    return Array.isArray(data) ? data : [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    } catch (error) {
      console.error('Failed to save users:', error);
    }
  }, [users]);

  useEffect(() => {
    try {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser));
    } catch (error) {
      console.error('Failed to save current user:', error);
    }
  }, [currentUser]);

  function register(name, email, password) {
    const existingUser = users.find(user => user.email === email);
    if (existingUser) {
      throw new Error('El correo ya está registrado.');
    }
    const newUser = {
      id: Date.now().toString(),
      name,
      email,
      password, // Password should be hashed in a real app
      dogProfile: {
        name: '',
        breed: '',
        birthMonth: '',
        birthYear: '',
        dogPhoto: null,
        userPhoto: null
      }
    };
    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
  }

  function login(email, password) {
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) {
      throw new Error('Correo o clave incorrectos.');
    }
    // Ensure user has dogProfile structure
    const userWithProfile = {
      ...user,
      dogProfile: user.dogProfile || {
        name: '',
        breed: '',
        birthMonth: '',
        birthYear: '',
        dogPhoto: null,
        userPhoto: null
      }
    };
    setCurrentUser(userWithProfile);
  }

  function updateDogProfile(updates) {
    if (!currentUser) return;
    setCurrentUser(prevUser => {
      const currentDogProfile = prevUser.dogProfile || {};
      const updatedUser = {
        ...prevUser,
        dogProfile: { ...currentDogProfile, ...updates }
      };
      // Also update in users array
      setUsers(prevUsers =>
        prevUsers.map(u => u.id === prevUser.id ? updatedUser : u)
      );
      return updatedUser;
    });
  }
  
  function logout() {
    setCurrentUser(null);
  }

  const value = {
    currentUser,
    login,
    logout,
    register,
    updateDogProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
