
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("civicfix_user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      localStorage.removeItem("civicfix_user");
      return null;
    }
  });

  const [token, setToken] = useState(() =>
    localStorage.getItem("civicfix_token")
  );

  const [loading, setLoading] = useState(true);

  // Save authentication data
  const saveSession = useCallback((data) => {
    localStorage.setItem("civicfix_token", data.token);
    localStorage.setItem("civicfix_user", JSON.stringify(data.user));

    setToken(data.token);
    setUser(data.user);
  }, []);

  // Clear authentication data
  const logout = useCallback(() => {
    localStorage.removeItem("civicfix_token");
    localStorage.removeItem("civicfix_user");

    setToken(null);
    setUser(null);
  }, []);

  // Login
  const login = async ({ email, password, role }) => {
    const response = await api.post("/auth/login", {
      email,
      password,
      role,
    });

    saveSession(response.data);

    return response.data;
  };

  // Register (public registration always creates a resident)
  const register = async (formData) => {
    const response = await api.post("/auth/register", formData);

    saveSession(response.data);

    return response.data;
  };

  // Validate the saved session when the application starts
  useEffect(() => {
    const verifySession = async () => {
      const savedToken = localStorage.getItem("civicfix_token");

      if (!savedToken) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");

        const currentUser = response.data.user;

        if (!currentUser) {
          throw new Error("Invalid user session");
        }

        setUser(currentUser);
        setToken(savedToken);

        localStorage.setItem(
          "civicfix_user",
          JSON.stringify(currentUser)
        );
      } catch {
        logout();
      } finally {
        setLoading(false);
      }
    };

    verifySession();
  }, [logout]);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(user && token),
      login,
      register,
      logout,
    }),
    [user, token, loading, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook for accessing authentication
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};

export default AuthContext;
