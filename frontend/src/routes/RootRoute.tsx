import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import OnboardingRedirect from "../pages/OnboardingRedirect";

export default function RootRoute() {
  const { user, loading } = useAuth();

  if (loading) return null;

  if (!user) {
    return <Navigate to="/landing" replace />;
  }

  return <OnboardingRedirect />;
}
