import { ReactNode, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { isAdminUser } from "@/lib/adminAuth";

const RequireAdmin = ({ children }: { children: ReactNode }) => {
  const { user, authLoading } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!user) {
      navigate("/admin/login", { replace: true, state: { from: location.pathname } });
      return;
    }

    if (!isAdminUser(user)) {
      navigate("/dashboard", { replace: true });
    }
  }, [authLoading, user, navigate, location.pathname]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !isAdminUser(user)) {
    return null;
  }

  return <>{children}</>;
};

export default RequireAdmin;
