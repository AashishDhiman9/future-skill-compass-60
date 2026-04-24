import { ReactNode, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useApp } from "@/context/AppContext";

interface Props {
  children: ReactNode;
  /** If true, also require completed onboarding. Defaults to true. */
  requireOnboarding?: boolean;
}

const RequireAuth = ({ children, requireOnboarding = true }: Props) => {
  const { isAuthenticated, authLoading, profile } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      navigate("/auth", { replace: true });
      return;
    }
    if (requireOnboarding && profile && !profile.onboarding_complete && location.pathname !== "/onboarding/interests") {
      navigate("/onboarding/interests", { replace: true });
    }
  }, [isAuthenticated, authLoading, profile, requireOnboarding, navigate, location.pathname]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) return null;
  return <>{children}</>;
};

export default RequireAuth;
