import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getMyBusiness } from "../api/onboarding.api";
import { useAuth } from "../context/AuthContext";

export default function OnboardingRedirect() {

  const navigate = useNavigate();
  const { user,loading } = useAuth();

  useEffect(() => {
  if (loading) return;

  if (!user) {
    navigate("/login");
    return;
  }

  const checkBusiness = async () => {
    try {
      const business = await getMyBusiness();
      if (business) {
        navigate(`/business/${business.businessId}/dashboard`);
      } else {
        navigate("/create-business");
      }
    } catch (err: any) {
      if (err?.response?.status === 403) {
        localStorage.removeItem("turnify_user");
        window.location.replace("/login"); // ✅ hard redirect, breaks the loop
      } else {
        console.error("Onboarding error:", err);
      }
    }
  };

  checkBusiness();
}, [navigate, user, loading]); // ✅ added loading

  return (
    <div className="min-h-screen flex items-center justify-center text-slate-500">
      Checking your setup...
    </div>
  );
}
