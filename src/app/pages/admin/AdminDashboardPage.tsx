import { useState } from 'react';
import { Navigate, Link, useNavigate } from 'react-router';
import {
  BarChart3,
  Bell,
  Bot,
  Briefcase,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FolderKanban,
  Images,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Package,
  Ruler,
  Search,
  Settings,
  UserCheck,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../../store';
import { clearCredentials } from '../../../store/slices/authSlice';
import { useGetNotificationsQuery, useLogoutUserMutation } from '../../../store/api/baseApi';
import { AdminOverviewSection } from './sections/AdminOverviewSection';
import { AdminCatalogSection } from './sections/AdminCatalogSection';
import { AdminCrmSection } from './sections/AdminCrmSection';
import { AdminOperationsSection } from './sections/AdminOperationsSection';

type SectionId =
  | 'dashboard'
  | 'analytics'
  | 'products'
  | 'categories'
  | 'before-after'
  | 'projects'
  | 'leads'
  | 'measurements'
  | 'site-visits'
  | 'agents'
  | 'chats'
  | 'chatbot'
  | 'contacts'
  | 'notifications'
  | 'settings'
  | 'profile';

const NAV_ITEMS: { id: SectionId; label: string; icon: any; adminOnly?: boolean }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, adminOnly: true },
  { id: 'analytics', label: 'Website Analytics', icon: BarChart3, adminOnly: true },
  { id: 'products', label: 'Products', icon: Package, adminOnly: true },
  { id: 'categories', label: 'Categories', icon: FolderKanban, adminOnly: true },
  { id: 'before-after', label: 'Before & After Gallery', icon: Images, adminOnly: true },
  { id: 'projects', label: 'Projects', icon: Briefcase, adminOnly: true },
  { id: 'leads', label: 'Leads', icon: Users },
  { id: 'measurements', label: 'Measurement Requests', icon: Ruler },
  { id: 'site-visits', label: 'Site Visit Requests', icon: CalendarClock },
  { id: 'agents', label: 'Agents', icon: UserCheck, adminOnly: true },
  { id: 'chats', label: 'Live Chats', icon: MessageSquare },
  { id: 'chatbot', label: 'Chatbot & FAQs', icon: Bot, adminOnly: true },
  { id: 'contacts', label: 'Contact Enquiries', icon: Mail, adminOnly: true },
  { id: 'notifications', label: 'Email Notifications', icon: Bell, adminOnly: true },
  { id: 'settings', label: 'Website Settings', icon: Settings, adminOnly: true },
  { id: 'profile', label: 'Admin Profile', icon: UserCog, adminOnly: true },
];

export function AdminDashboardPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { token, user } = useAppSelector((s) => s.auth);
  const [logoutUser] = useLogoutUserMutation();
  const { data: notifRes } = useGetNotificationsQuery(undefined, { skip: !token });

  const isAgent = user?.userType === 'agent';
  const visibleNav = NAV_ITEMS.filter((item) => !(isAgent && item.adminOnly));
  const [activeTab, setActiveTab] = useState<SectionId>(isAgent ? 'leads' : 'dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickJump, setQuickJump] = useState('');

  if (!token || !user) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    await logoutUser().catch(() => {});
    dispatch(clearCredentials());
    navigate('/admin/login');
  };

  const activeLabel = NAV_ITEMS.find((i) => i.id === activeTab)?.label || 'Dashboard';
  const unreadNotifs = (notifRes?.data || []).filter((n: any) => !n.isRead).length;

  const filteredNav = quickJump.trim()
    ? visibleNav.filter((i) => i.label.toLowerCase().includes(quickJump.trim().toLowerCase()))
    : visibleNav;

  const selectTab = (id: SectionId) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  const SidebarContent = (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex items-center justify-between gap-2 px-2 pb-5 border-b border-[#E8E6DF]">
        {!sidebarCollapsed && (
          <div className="min-w-0">
            <span className="inline-block rounded-full bg-[#F8D65C] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#242424]">
              Krishna Carpet
            </span>
            <h1 className="mt-1.5 text-base font-semibold text-[#242424] truncate">
              {isAgent ? 'Agent Workspace' : 'Admin Studio'}
            </h1>
          </div>
        )}
        <button
          type="button"
          onClick={() => setSidebarCollapsed((c) => !c)}
          className="hidden md:inline-flex rounded-full border border-[#E8E6DF] bg-[#F8F7F2] p-1.5 text-[#777777] hover:text-[#242424]"
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Admin Profile Mini Card */}
      {!sidebarCollapsed && (
        <div className="my-4 flex items-center gap-3 rounded-2xl border border-[#E8E6DF] bg-[#F8F7F2] p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F8D65C] text-xs font-bold text-[#242424]">
            {String(user.name || 'A').slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#242424] truncate">{user.name}</p>
            <p className="text-[11px] text-[#777777] truncate">{user.role.toUpperCase()}</p>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto pr-1 mt-2">
        {visibleNav.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectTab(item.id)}
              title={item.label}
              className={`w-full flex items-center gap-3 rounded-full px-3.5 py-2.5 text-xs font-medium transition-all ${
                active
                  ? 'bg-[#F8D65C] text-[#242424] font-semibold shadow-sm'
                  : 'text-[#777777] hover:bg-[#F8F7F2] hover:text-[#242424]'
              } ${sidebarCollapsed ? 'justify-center px-2' : ''}`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="mt-4 border-t border-[#E8E6DF] pt-3 space-y-1.5">
        <Link
          to="/"
          className={`flex items-center gap-2.5 rounded-full px-3.5 py-2 text-xs font-medium text-[#777777] hover:bg-[#F8F7F2] hover:text-[#242424] ${
            sidebarCollapsed ? 'justify-center px-2' : ''
          }`}
          title="View Customer Website"
        >
          <ExternalLink className="h-4 w-4 shrink-0" />
          {!sidebarCollapsed && <span>View Customer Website</span>}
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          title="Logout"
          className={`w-full flex items-center gap-2.5 rounded-full px-3.5 py-2 text-xs font-medium text-red-600 hover:bg-red-50 ${
            sidebarCollapsed ? 'justify-center px-2' : ''
          }`}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!sidebarCollapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#E9E9E5] text-[#242424] p-2 sm:p-4 md:p-5">
      <div className="mx-auto max-w-[1600px] min-h-[calc(100vh-2.5rem)] rounded-3xl border border-[#E8E6DF] bg-[#F8F7F2] shadow-sm flex overflow-hidden">
        {/* Desktop Sidebar */}
        <aside
          className={`hidden md:flex shrink-0 flex-col border-r border-[#E8E6DF] bg-white p-4 transition-all duration-200 ${
            sidebarCollapsed ? 'w-20' : 'w-64'
          }`}
        >
          {SidebarContent}
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <div
              className="fixed inset-0 bg-black/30"
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside className="relative z-10 w-72 max-w-[85vw] bg-white p-5 shadow-xl">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="absolute top-4 right-4 rounded-full p-1.5 text-[#777777] hover:bg-[#F8F7F2]"
              >
                <X className="h-4 w-4" />
              </button>
              {SidebarContent}
            </aside>
          </div>
        )}

        {/* Main Content Surface */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Header */}
          <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-[#E8E6DF] bg-[#F8F7F2]/95 backdrop-blur px-5 py-4 md:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="md:hidden rounded-full border border-[#E8E6DF] bg-white p-2 text-[#242424]"
                aria-label="Open menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div>
                <div className="flex items-center gap-1.5 text-[11px] text-[#777777]">
                  <span>Admin</span>
                  <span>/</span>
                  <span className="text-[#242424] font-medium">{activeLabel}</span>
                </div>
                <h2 className="text-xl md:text-2xl font-semibold tracking-tight text-[#242424]">
                  {activeLabel}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Quick Module Search */}
              <div className="relative hidden sm:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#777777]" />
                <input
                  type="text"
                  value={quickJump}
                  onChange={(e) => setQuickJump(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && filteredNav[0]) {
                      selectTab(filteredNav[0].id);
                      setQuickJump('');
                    }
                  }}
                  placeholder="Jump to module..."
                  className="w-44 lg:w-56 rounded-full border border-[#E8E6DF] bg-white pl-8 pr-3 py-1.5 text-xs text-[#242424] placeholder:text-[#777777] focus:border-[#E9BD38] focus:outline-none"
                />
              </div>

              {!isAgent && (
                <>
                  <button
                    type="button"
                    onClick={() => selectTab('notifications')}
                    className="relative rounded-full border border-[#E8E6DF] bg-white p-2 text-[#242424] hover:border-[#E9BD38]"
                    title="Notifications"
                  >
                    <Bell className="h-4 w-4" />
                    {unreadNotifs > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 h-4 min-w-4 rounded-full bg-[#F8D65C] px-1 text-[10px] font-bold text-[#242424] flex items-center justify-center">
                        {unreadNotifs}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => selectTab('settings')}
                    className="rounded-full border border-[#E8E6DF] bg-white p-2 text-[#242424] hover:border-[#E9BD38]"
                    title="Website Settings"
                  >
                    <Settings className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => selectTab('profile')}
                    className="flex items-center gap-2 rounded-full border border-[#E8E6DF] bg-white pl-1.5 pr-3 py-1 text-xs font-medium text-[#242424] hover:border-[#E9BD38]"
                    title="Admin Profile"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F8D65C] text-[10px] font-bold text-[#242424]">
                      {String(user.name || 'A').slice(0, 2).toUpperCase()}
                    </span>
                    <span className="hidden lg:inline">{user.name}</span>
                  </button>
                </>
              )}
            </div>
          </header>

          {/* Module Body */}
          <main className="flex-1 p-5 md:p-8 overflow-y-auto">
            {(activeTab === 'dashboard' || activeTab === 'analytics') && (
              <AdminOverviewSection mode={activeTab} />
            )}

            {(activeTab === 'products' ||
              activeTab === 'categories' ||
              activeTab === 'before-after' ||
              activeTab === 'projects') && <AdminCatalogSection tab={activeTab} />}

            {(activeTab === 'leads' ||
              activeTab === 'measurements' ||
              activeTab === 'site-visits' ||
              activeTab === 'contacts') && <AdminCrmSection tab={activeTab} />}

            {(activeTab === 'agents' ||
              activeTab === 'chats' ||
              activeTab === 'chatbot' ||
              activeTab === 'notifications' ||
              activeTab === 'settings' ||
              activeTab === 'profile') && <AdminOperationsSection tab={activeTab} />}
          </main>
        </div>
      </div>
    </div>
  );
}
