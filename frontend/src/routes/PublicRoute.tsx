import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

interface Props {
  children: React.ReactNode;
}

export default function PublicRoute({ children }: Props) {
  const { user, loading } = useAuth();

  if (loading) return null; // ✅ don't redirect while auth initializes

  if (user) return <Navigate to="/" replace />;

  return <>{children}</>;
}