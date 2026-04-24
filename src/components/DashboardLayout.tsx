import { ReactNode, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Sparkles, LayoutDashboard, ClipboardList, Target, Map, BookOpen, BarChart3, Flag, Bot, FileText, Bell, LogOut, Menu, X, ChevronRight } from "lucide-react";
import { useApp } from "@/context/AppContext";

const navItems = [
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
];

const DashboardLayout = ({ children }: { children: ReactNode }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, logout } = useApp();
  const displayName = profile?.name || profile?.email?.split("@")[0] || "Student";

  const handleLogout = async () => { await logout(); navigate("/"); };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Mobile overlay */}
      {sidebarOpen && <div className="fixed inset-0 bg-background/80 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-card/80 backdrop-blur-xl border-r border-border/50 sidebar-glow flex flex-col transform transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="h-16 flex items-center gap-2 px-6 border-b border-border/50">
          <Sparkles className="h-5 w-5 text-primary" />
          <span className="font-display font-bold text-foreground">SkillForge</span>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden ml-auto text-muted-foreground"><X className="h-5 w-5" /></button>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <button key={item.path} onClick={() => { navigate(item.path); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${active ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"}`}>
                <item.icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </nav>
        <div className="p-3 border-t border-border/50">
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all">
            <LogOut className="h-4 w-4" /> Log Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border/50 flex items-center justify-between px-6 bg-card/40 backdrop-blur-xl">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-muted-foreground"><Menu className="h-5 w-5" /></button>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-4">
            <button className="relative text-muted-foreground hover:text-foreground transition-colors">
              <Bell className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-primary" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-semibold">
                {displayName[0]?.toUpperCase() || "S"}
              </div>
              <span className="text-sm font-medium text-foreground hidden sm:block">{displayName}</span>
            </div>
          </div>
        </header>
        <main className="flex-1 p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
