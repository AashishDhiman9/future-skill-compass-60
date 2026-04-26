import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppProvider } from "@/context/AppContext";
import RequireAuth from "@/components/RequireAuth";
import RequireAdmin from "@/components/RequireAdmin";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import OnboardingInterests from "./pages/OnboardingInterests";
import DashboardRedirect from "./pages/DashboardRedirect";
import Assessment from "./pages/Assessment";
import Skills from "./pages/Skills";
import Careers from "./pages/Careers";
import Roadmap from "./pages/Roadmap";
import Resources from "./pages/Resources";
import Progress from "./pages/Progress";
import Goals from "./pages/Goals";
import Chat from "./pages/Chat";
import Resume from "./pages/Resume";
import Mentors from "./pages/Mentors";
import MentorDetails from "./pages/MentorDetails";
import JoinAsMentor from "./pages/JoinAsMentor";
import MentorDashboard from "./pages/MentorDashboard";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const Protected = ({ children }: { children: React.ReactNode }) => (
  <RequireAuth>{children}</RequireAuth>
);

const UserProtected = ({ children, requireOnboarding = true }: { children: React.ReactNode; requireOnboarding?: boolean }) => (
  <RequireAuth allowedRoles={["user"]} requireOnboarding={requireOnboarding}>
    {children}
  </RequireAuth>
);

const MentorProtected = ({ children }: { children: React.ReactNode }) => (
  <RequireAuth allowedRoles={["mentor"]} requireOnboarding={false}>
    {children}
  </RequireAuth>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AppProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<RequireAdmin><AdminDashboard /></RequireAdmin>} />
            <Route
              path="/onboarding/interests"
              element={
                <UserProtected requireOnboarding={false}>
                  <OnboardingInterests />
                </UserProtected>
              }
            />
            <Route path="/dashboard" element={<Protected><DashboardRedirect /></Protected>} />
            <Route path="/assessment" element={<UserProtected><Assessment /></UserProtected>} />
            <Route path="/skills" element={<UserProtected><Skills /></UserProtected>} />
            <Route path="/careers" element={<UserProtected><Careers /></UserProtected>} />
            <Route path="/roadmap" element={<UserProtected><Roadmap /></UserProtected>} />
            <Route path="/resources" element={<UserProtected><Resources /></UserProtected>} />
            <Route path="/progress" element={<UserProtected><Progress /></UserProtected>} />
            <Route path="/goals" element={<UserProtected><Goals /></UserProtected>} />
            <Route path="/chat" element={<UserProtected><Chat /></UserProtected>} />
            <Route path="/resume" element={<UserProtected><Resume /></UserProtected>} />
            <Route path="/mentors" element={<Protected><Mentors /></Protected>} />
            <Route path="/mentor-details" element={<Protected><MentorDetails /></Protected>} />
            <Route path="/join-as-mentor" element={<UserProtected><JoinAsMentor /></UserProtected>} />
            <Route
              path="/mentor-dashboard"
              element={
                <MentorProtected>
                  <MentorDashboard />
                </MentorProtected>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AppProvider>
  </QueryClientProvider>
);

export default App;
