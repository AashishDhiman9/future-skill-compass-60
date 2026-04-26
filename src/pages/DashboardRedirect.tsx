import { Navigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { hasOnboardingPending, redirectUser } from "@/lib/authFlow";
import DashboardHome from "@/pages/DashboardHome";

const DashboardRedirect = () => {
  const { user, profile } = useApp();

  const destination = redirectUser(profile, hasOnboardingPending(user?.id));

  if (destination !== "/dashboard") {
    return <Navigate to={destination} replace />;
  }

  return <DashboardHome />;
};

export default DashboardRedirect;
