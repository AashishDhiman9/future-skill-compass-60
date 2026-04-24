import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppProvider } from "@/context/AppContext";
import RequireAuth from "@/components/RequireAuth";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import OnboardingInterests from "./pages/OnboardingInterests";
import DashboardHome from "./pages/DashboardHome";
import Assessment from "./pages/Assessment";
import Skills from "./pages/Skills";
import Careers from "./pages/Careers";
import Roadmap from "./pages/Roadmap";
import Resources from "./pages/Resources";
import Progress from "./pages/Progress";
import Goals from "./pages/Goals";
import Chat from "./pages/Chat";
import Resume from "./pages/Resume";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const Protected = ({ children }: { children: React.ReactNode }) => (
  <RequireAuth>{children}</RequireAuth>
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
            <Route
              path="/onboarding/interests"
              element={
                <RequireAuth requireOnboarding={false}>
                  <OnboardingInterests />
                </RequireAuth>
              }
            />
            <Route path="/dashboard" element={<Protected><DashboardHome /></Protected>} />
            <Route path="/assessment" element={<Protected><Assessment /></Protected>} />
            <Route path="/skills" element={<Protected><Skills /></Protected>} />
            <Route path="/careers" element={<Protected><Careers /></Protected>} />
            <Route path="/roadmap" element={<Protected><Roadmap /></Protected>} />
            <Route path="/resources" element={<Protected><Resources /></Protected>} />
            <Route path="/progress" element={<Protected><Progress /></Protected>} />
            <Route path="/goals" element={<Protected><Goals /></Protected>} />
            <Route path="/chat" element={<Protected><Chat /></Protected>} />
            <Route path="/resume" element={<Protected><Resume /></Protected>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AppProvider>
  </QueryClientProvider>
);

export default App;
