import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Box,
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquareText,
  Settings,
  ShieldCheck,
  Tags,
  X,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../hooks/useAuth';
import { adminRoute, getPublicSiteUrl } from '../utils/adminRouting';

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate(adminRoute('login'));
  };

  const navItems = [
    { to: adminRoute(), end: true, label: 'Dashboard Overview', icon: LayoutDashboard },
    { to: adminRoute('products'), label: 'Products & Specs', icon: Box },
    { to: adminRoute('categories'), label: 'Categories', icon: Tags },
    { to: adminRoute('marketing'), label: 'Promotions & Sliders', icon: Megaphone },
    { to: adminRoute('enquiries'), label: 'Enquiries & Quotes', icon: MessageSquareText },
    { to: adminRoute('content'), label: 'Services, Projects, Clients & Reviews', icon: FolderKanban },
    { to: adminRoute('settings'), label: 'Company & SEO Settings', icon: Settings },
  ];

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
      isActive
        ? 'bg-amberforge-500 text-white shadow-sm'
        : 'text-steel-300 hover:bg-navy-800 hover:text-white'
    }`;

  return (
    <div className="min-h-screen flex bg-steel-100 text-steel-900">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-navy-950/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Admin Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-68 flex flex-col bg-navy-950 text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-navy-800 px-5 py-4">
          <BrandLogo variant="light" size="sm" showSubtitle={false} />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden rounded p-1 text-steel-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3 overflow-y-auto">
          {navItems.map(({ to, end, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={linkClass}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-navy-800 p-4 space-y-3">
          <div className="rounded-lg bg-navy-900 px-3 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-bold text-white truncate">{admin?.name || 'Admin'}</div>
              <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-emerald-300">
                <ShieldCheck className="h-3 w-3" /> {admin?.role || 'admin'}
              </span>
            </div>
            <div className="text-[11px] text-steel-400 truncate">{admin?.email}</div>
          </div>

          <a
            href={getPublicSiteUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-md border border-navy-700 py-2 text-xs font-semibold text-steel-200 hover:bg-navy-800"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Live Website
          </a>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-red-600/20 py-2 text-xs font-semibold text-red-300 hover:bg-red-600 hover:text-white transition"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-steel-200 bg-white px-4 sm:px-6 py-3.5 shadow-sm">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden rounded-md border border-steel-200 p-2 text-navy-900"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display text-lg font-bold text-navy-900">
                SP INDUSTRIES Control Console
              </h1>
              <p className="text-xs text-steel-500">
                Manage doors, campaigns, enquiries, quotes & site settings
              </p>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
