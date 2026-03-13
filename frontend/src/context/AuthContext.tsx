import { createContext, useContext, useEffect, useState } from "react";

interface User {
  token: string;
  email: string;
  name: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;        // ✅ add this
  loginUser: (data: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);   // ✅ add this

  useEffect(() => {
    const stored = localStorage.getItem("turnify_user");
    if (stored) {
      setUser(JSON.parse(stored));
    }
    setLoading(false);                             // ✅ add this
  }, []);

  const loginUser = (data: User) => {
    setUser(data);
    localStorage.setItem("turnify_user", JSON.stringify(data));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("turnify_user");
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}