import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getMyBusiness } from "../api/onboarding.api";
import { useAuth } from "../context/AuthContext";

export default function OnboardingRedirect() {

  const navigate = useNavigate();
  const { user, loading } = useAuth();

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
          return;
        }

        if (user.role === "BUSINESS_OWNER") {
          navigate("/create-business");
          return;
        }

        localStorage.removeItem("turnify_user");
        window.location.replace("/login");
      } catch (err: any) {
        if (err?.response?.status === 403) {
          localStorage.removeItem("turnify_user");
          window.location.replace("/login");
        } else if (err?.response?.status === 400 && user.role === "BUSINESS_OWNER") {
          navigate("/create-business");
        } else {
          console.error("Onboarding error:", err);
        }
      }
    };

    checkBusiness();
  }, [navigate, user, loading]);

  return (
    <div className="min-h-screen flex items-center justify-center text-slate-500">
      Checking your setup...
    </div>
  );
}
