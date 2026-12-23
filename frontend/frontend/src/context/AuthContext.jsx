
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import { api } from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check whether user is already logged in
  const checkAuth = async () => {
    try {
      const data = await api("/auth/me");
      setUser(data.user);
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  // Register
  const register = async (formData) => {
    const data = await api("/auth/register", {
      method: "POST",
      body: JSON.stringify(formData)
    });

    setUser(data.user);
    return data;
  };

  // Login
  const login = async (formData) => {
    const data = await api("/auth/login", {
      method: "POST",
      body: JSON.stringify(formData)
    });

    setUser(data.user);
    return data;
  };

  // Logout
  const logout = async () => {
    try {
      await api("/auth/logout", {
        method: "POST"
      });
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        register,
        login,
        logout,
        checkAuth
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
