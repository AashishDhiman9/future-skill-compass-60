import { ReactNode, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { AppRole, canAccessRole, checkAuth, hasOnboardingPending, redirectUser, shouldShowOnboarding } from "@/lib/authFlow";

interface Props {
  children: ReactNode;
  /** If true, also require completed onboarding. Defaults to true. */
  requireOnboarding?: boolean;
  allowedRoles?: AppRole[];
}

const RequireAuth = ({ children, requireOnboarding = true, allowedRoles }: Props) => {
  const { user, session, isAuthenticated, authLoading, profile } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const isProfileLoading = isAuthenticated && !profile;
  const pendingOnboarding = hasOnboardingPending(user?.id);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated || !checkAuth(session)) {
      navigate("/auth", { replace: true });
      return;
    }
    if (!profile) {
      return;
    }
    if (!canAccessRole(profile, allowedRoles)) {
      navigate(redirectUser(profile, pendingOnboarding), { replace: true });
      return;
    }
    if (location.pathname === "/onboarding/interests" && !shouldShowOnboarding(profile, pendingOnboarding)) {
      navigate(redirectUser(profile, pendingOnboarding), { replace: true });
      return;
    }
    if (requireOnboarding && shouldShowOnboarding(profile, pendingOnboarding) && location.pathname !== "/onboarding/interests") {
      navigate("/onboarding/interests", { replace: true });
    }
  }, [session, isAuthenticated, authLoading, profile, requireOnboarding, allowedRoles, navigate, location.pathname, pendingOnboarding]);

  if (authLoading || isProfileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated || !profile) return null;
  return <>{children}</>;
};

export default RequireAuth;
