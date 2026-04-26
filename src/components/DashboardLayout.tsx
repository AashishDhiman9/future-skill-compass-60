import { ReactNode, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Sparkles, LayoutDashboard, ClipboardList, Target, Map, BookOpen, BarChart3, Flag, Bot, FileText, Bell, LogOut, Menu, X, ChevronRight, Users, BriefcaseBusiness } from "lucide-react";
import { useApp } from "@/context/AppContext";

const userNavItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { label: "Assessment", icon: ClipboardList, path: "/assessment" },
  { label: "Skills", icon: Target, path: "/skills" },
  { label: "Careers", icon: Map, path: "/careers" },
  { label: "Roadmap", icon: ChevronRight, path: "/roadmap" },
  { label: "Resources", icon: BookOpen, path: "/resources" },
  { label: "Progress", icon: BarChart3, path: "/progress" },
  { label: "Goals", icon: Flag, path: "/goals" },
  { label: "AI Chat", icon: Bot, path: "/chat" },
  { label: "Resume", icon: FileText, path: "/resume" },
  { label: "Mentors", icon: Users, path: "/mentors" },
];

const mentorNavItems = [
  { label: "Mentor Dashboard", icon: BriefcaseBusiness, path: "/mentor-dashboard" },
  { label: "Mentor Marketplace", icon: Users, path: "/mentors" },
];

const DashboardLayout = ({ children }: { children: ReactNode }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, logout } = useApp();
  const displayName = profile?.name || profile?.email?.split("@")[0] || "Student";
  const navItems = profile?.role === "mentor" ? mentorNavItems : userNavItems;

  const handleLogout = async () => { await logout(); navigate("/"); };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Mobile overlay */}
      {sidebarOpen && <div className="fixed inset-0 bg-background/70 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-60 bg-sidebar border-r border-sidebar-border flex flex-col transform transition-transform duration-200 ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="h-14 flex items-center gap-2 px-4 border-b border-sidebar-border">
          <Sparkles className="h-4 w-4 text-primary" />
          <span className="font-semibold text-sm text-foreground tracking-tight">SkillForge</span>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden ml-auto text-muted-foreground"><X className="h-4 w-4" /></button>
          </div>
          <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
            {navItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <button key={item.path} onClick={() => { navigate(item.path); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[13px] transition-colors ${active ? "bg-sidebar-accent text-foreground font-medium" : "text-sidebar-foreground hover:text-foreground hover:bg-sidebar-accent/60"}`}>
                <item.icon className="h-4 w-4 shrink-0 opacity-80" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="p-2 border-t border-sidebar-border">
          <button onClick={handleLogout} className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[13px] text-sidebar-foreground hover:text-destructive hover:bg-destructive/10 transition-colors">
            <LogOut className="h-4 w-4" /> Log out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-border flex items-center justify-between px-6 bg-background">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-muted-foreground"><Menu className="h-5 w-5" /></button>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-3">
            <button className="relative text-muted-foreground hover:text-foreground transition-colors">
              <Bell className="h-4 w-4" />
              <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-primary" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-foreground text-xs font-medium">
                {displayName[0]?.toUpperCase() || "S"}
              </div>
              <span className="text-sm text-foreground hidden sm:block">{displayName}</span>
            </div>
          </div>
        </header>
        <main className="flex-1 px-6 py-8 lg:px-10 lg:py-10 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
