import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from "react";
import { useNavigate } from "react-router-dom";

type User = {
  id: number | null; // always present, null if missing
  username: string;
  role: "admin" | "student";
  fullname?: string; // <-- add this
  gmail?: string;
};

type AuthContextType = {
  user: User | null;
  token: string | null;
  login: (user: User, token: string) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  // ✅ Load saved user & token from localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    const savedToken = localStorage.getItem("token");

    if (savedUser && savedToken) {
      const parsedUser = JSON.parse(savedUser);
      setUser({
        id: typeof parsedUser.id === "number" ? parsedUser.id : null,
        username: parsedUser.username,
        role: parsedUser.role,
      });
      setToken(savedToken);
    }
  }, []);

  // ✅ Login function
  const login = (user: User, token: string) => {
    // Always ensure id is a number or null
    const safeUser: User = {
      id: typeof user.id === "number" ? user.id : null,
      username: user.username,
      role: user.role,
    };
    setUser(safeUser);
    setToken(token);

    localStorage.setItem("user", JSON.stringify(safeUser));
    localStorage.setItem("token", token);

    navigate("/dashboard"); // redirect after login
  };

  // ✅ Logout function
  const logout = () => {
    setUser(null);
    setToken(null);

    localStorage.removeItem("user");
    localStorage.removeItem("token");

    navigate("/login"); // redirect to login page
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// ✅ Custom hook to use AuthContext
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
