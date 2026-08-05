// edu-flow-web/components/layout/sidebar.tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import {
  HomeIcon,
  UserGroupIcon,
  AcademicCapIcon,
  BookOpenIcon,
  Cog6ToothIcon,
  CalendarIcon,
  DocumentTextIcon,
  UserPlusIcon,
  ShieldCheckIcon,
  ClipboardDocumentListIcon,
  ArrowRightOnRectangleIcon,
  ChevronDownIcon,
} from '@heroicons/react/24/outline';

interface NavItem {
  name: string;
  href: string;
  icon: any;
  roles?: string[];
}

interface NavGroup {
  name: string;
  icon: any;
  items: NavItem[];
  roles?: string[];
}

function isGroup(item: NavItem | NavGroup): item is NavGroup {
  return 'items' in item;
}

const roleColors: Record<string, string> = {
  SUPER_ADMIN: '#ff3c78',
  ADMIN: '#ffb84d',
  TEACHER: '#00d4ff',
  ACCOUNTANT: '#00ff88',
  STUDENT: '#a78bfa',
};

const roleGradients: Record<string, string> = {
  SUPER_ADMIN: 'linear-gradient(135deg, #ff3c78, #cc0050)',
  ADMIN: 'linear-gradient(135deg, #ffb84d, #f59e0b)',
  TEACHER: 'linear-gradient(135deg, #00d4ff, #0099cc)',
  ACCOUNTANT: 'linear-gradient(135deg, #00ff88, #00cc66)',
  STUDENT: 'linear-gradient(135deg, #a78bfa, #7c3aed)',
};

export default function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const [rotation, setRotation] = useState(0);

  // ── NAVIGATION (MOLIYA O'CHIRILDI) ──
  const navigation: (NavItem | NavGroup)[] = [
    // Dashboard - hamma ko'radi
    { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },

    // ── TA'LIM ──
    {
      name: "Ta'lim",
      icon: AcademicCapIcon,
      roles: ['SUPER_ADMIN', 'ADMIN', 'TEACHER'],
      items: [
        { name: "O'quvchilar", href: '/dashboard/students', icon: UserGroupIcon },
        { name: "O'qituvchilar", href: '/dashboard/teachers', icon: AcademicCapIcon },
        { name: 'Kurslar', href: '/dashboard/courses', icon: DocumentTextIcon },
        { name: 'Guruhlar', href: '/dashboard/groups', icon: BookOpenIcon },
      ],
    },

    // ── DARS JARAYONI ──
    {
      name: 'Dars jarayoni',
      icon: CalendarIcon,
      roles: ['SUPER_ADMIN', 'ADMIN', 'TEACHER', 'STUDENT'],
      items: [
        { name: 'Davomat', href: '/dashboard/attendance', icon: CalendarIcon },
        { name: 'Testlar', href: '/dashboard/tests', icon: ClipboardDocumentListIcon },
      ],
    },

    // ❌ MOLIYA - BUTUNLAY O'CHIRILDI

    // ── TIZIM ──
    {
      name: 'Tizim',
      icon: Cog6ToothIcon,
      roles: ['SUPER_ADMIN', 'ADMIN'],
      items: [
        { name: 'Foydalanuvchilar', href: '/dashboard/users', icon: UserPlusIcon },
        { name: 'Ruxsatlar', href: '/dashboard/roles', icon: ShieldCheckIcon },
        { name: 'Sozlamalar', href: '/dashboard/settings', icon: Cog6ToothIcon },
      ],
    },

    // Profil - hamma ko'radi
    { name: 'Profil', href: '/dashboard/profile', icon: UserGroupIcon },
  ];

  // ── EFFECTS ──
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const newOpen: Record<string, boolean> = {};
    navigation.forEach(item => {
      if (isGroup(item)) {
        const hasActive = item.items.some(sub =>
          pathname === sub.href || pathname?.startsWith(sub.href + '/')
        );
        if (hasActive) newOpen[item.name] = true;
      }
    });
    setOpenGroups(prev => ({ ...prev, ...newOpen }));
  }, [pathname, mounted]);

  useEffect(() => {
    const interval = setInterval(() => {
      setRotation(prev => (prev + 0.3) % 360);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  // ── FILTER FUNCTIONS ──
  const hasAccess = (item: NavItem | NavGroup): boolean => {
    if (!user) return false;

    // STUDENT
    if (user.role === 'STUDENT') {
      if (isGroup(item)) {
        if (item.name === "Ta'lim") return false;
        if (item.name === 'Tizim') return false;
        if (item.name === 'Dars jarayoni') {
          const filteredItems = item.items.filter(sub => hasAccess(sub));
          return filteredItems.length > 0;
        }
        return true;
      }
      if (item.name === 'Dashboard') return true;
      if (item.name === 'Profil') return true;
      if (item.name === 'Davomat') return true;
      if (item.name === 'Testlar') return true;
      return false;
    }

    // TEACHER
    if (user.role === 'TEACHER') {
      if (isGroup(item)) {
        if (item.name === 'Tizim') return false;
        if (item.name === "Ta'lim") return true;
        if (item.name === 'Dars jarayoni') return true;
        return false;
      }
      if (item.name === 'Dashboard') return true;
      if (item.name === 'Profil') return true;
      if (item.name === 'Davomat') return true;
      if (item.name === 'Testlar') return true;
      if (item.name === "O'quvchilar") return true;
      if (item.name === "O'qituvchilar") return true;
      if (item.name === 'Kurslar') return true;
      if (item.name === 'Guruhlar') return true;
      return false;
    }

    // ACCOUNTANT - Moliya o'chirilgani uchun faqat Dashboard va Profil
    if (user.role === 'ACCOUNTANT') {
      if (item.name === 'Dashboard') return true;
      if (item.name === 'Profil') return true;
      if (item.name === 'Davomat') return true;
      if (isGroup(item)) return false;
      return false;
    }

    // ADMIN, SUPER_ADMIN
    if (item.roles) {
      return item.roles.includes(user.role);
    }
    return true;
  };

  const filteredNavigation = navigation.filter(item => {
    if (isGroup(item)) {
      if (!hasAccess(item)) return false;
      const filteredItems = item.items.filter(sub => hasAccess(sub));
      return filteredItems.length > 0;
    }
    return hasAccess(item);
  });

  // ── RENDER ──
  if (!mounted) {
    return (
      <div className="w-56 bg-[#060b14] border-r border-cyan-500/5 min-h-screen p-4 flex items-center justify-center">
        <div className="w-5 h-5 border-2 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="w-56 bg-[#060b14] border-r border-cyan-500/5 min-h-screen p-4 flex items-center justify-center">
        <span className="text-gray-500 text-xl">🔒</span>
      </div>
    );
  }

  const roleColor = roleColors[user.role] || '#00d4ff';
  const roleGradient = roleGradients[user.role] || 'linear-gradient(135deg, #00d4ff, #a78bfa)';

  const toggleGroup = (name: string) => {
    setOpenGroups(prev => ({ ...prev, [name]: !prev[name] }));
  };

  const isActive = (href: string) => {
    return pathname === href || pathname?.startsWith(href + '/');
  };

  return (
    <div
      className={`
        ${collapsed ? 'w-16' : 'w-56'}
        bg-[#060b14]/95 backdrop-blur-xl
        border-r border-cyan-500/5
        min-h-screen flex flex-col
        transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]
        relative overflow-hidden
        shadow-[4px_0_60px_rgba(0,0,0,0.4)]
      `}
    >
      <style>{`
        @keyframes scanLine {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100%); }
        }
        @keyframes glowPulse {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.05); }
        }
        @keyframes neonPulse {
          0%, 100% { box-shadow: 0 0 15px rgba(0,212,255,0.05); }
          50% { box-shadow: 0 0 30px rgba(0,212,255,0.15); }
        }
        @keyframes rotate3d {
          0% { transform: rotateX(0deg) rotateY(0deg) rotateZ(0deg); }
          100% { transform: rotateX(360deg) rotateY(360deg) rotateZ(360deg); }
        }
        .sidebar-scan {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(0,212,255,0.08), transparent);
          animation: scanLine 6s ease-in-out infinite;
          pointer-events: none;
          z-index: 0;
        }
        .glow-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(60px);
          pointer-events: none;
          z-index: 0;
        }
        .glow-orb-top {
          top: -60px;
          right: -60px;
          width: 120px;
          height: 120px;
          background: radial-gradient(circle, rgba(0,212,255,0.06), transparent 70%);
          animation: glowPulse 4s ease-in-out infinite;
        }
        .glow-orb-bottom {
          bottom: -60px;
          left: -60px;
          width: 120px;
          height: 120px;
          background: radial-gradient(circle, rgba(167,139,250,0.06), transparent 70%);
          animation: glowPulse 5s ease-in-out infinite reverse;
        }
        .logo-3d {
          width: 40px;
          height: 40px;
          perspective: 800px;
          transform-style: preserve-3d;
          flex-shrink: 0;
          position: relative;
        }
        .logo-3d-inner {
          width: 100%;
          height: 100%;
          position: relative;
          transform-style: preserve-3d;
          animation: rotate3d 12s linear infinite;
        }
        .logo-face {
          position: absolute;
          width: 34px;
          height: 34px;
          border-radius: 8px;
          border: 1.5px solid rgba(0,212,255,0.12);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 700;
          background: rgba(0,212,255,0.04);
          backdrop-filter: blur(4px);
          color: #00d4ff;
          text-shadow: 0 0 10px rgba(0,212,255,0.2);
        }
        .logo-face-front  { transform: translateZ(17px); background: rgba(0,212,255,0.08); border-color: rgba(0,212,255,0.2); }
        .logo-face-back   { transform: rotateY(180deg) translateZ(17px); background: rgba(167,139,250,0.08); border-color: rgba(167,139,250,0.2); }
        .logo-face-right  { transform: rotateY(90deg) translateZ(17px); background: rgba(0,255,136,0.08); border-color: rgba(0,255,136,0.2); }
        .logo-face-left   { transform: rotateY(-90deg) translateZ(17px); background: rgba(255,60,120,0.08); border-color: rgba(255,60,120,0.2); }
        .logo-face-top    { transform: rotateX(90deg) translateZ(17px); background: rgba(255,184,77,0.08); border-color: rgba(255,184,77,0.2); }
        .logo-face-bottom { transform: rotateX(-90deg) translateZ(17px); background: rgba(167,139,250,0.08); border-color: rgba(167,139,250,0.2); }
        .logo-3d-glow {
          position: absolute;
          inset: -4px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(0,212,255,0.06), transparent 70%);
          pointer-events: none;
          animation: neonPulse 3s ease-in-out infinite;
        }
        .logo-title {
          font-size: 16px;
          font-weight: 700;
          background: linear-gradient(135deg, #00d4ff, #a78bfa);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .logo-sub {
          font-size: 9px;
          font-weight: 600;
          font-family: 'JetBrains Mono', monospace;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #4a5a70;
        }
        .nav-link {
          position: relative;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 12px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 500;
          color: #5a6a80;
          text-decoration: none;
          transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
          cursor: pointer;
          background: transparent;
          border: 1px solid transparent;
          overflow: hidden;
          z-index: 1;
          width: 100%;
        }
        .nav-link:hover {
          color: #e8f0ff;
          background: rgba(0,212,255,0.04);
          transform: translateX(4px);
          border-color: rgba(0,212,255,0.06);
        }
        .nav-link.active {
          color: #00d4ff;
          background: rgba(0,212,255,0.06);
          border-color: rgba(0,212,255,0.08);
          box-shadow: 0 0 30px rgba(0,212,255,0.03);
        }
        .nav-link.active::before {
          content: '';
          position: absolute;
          left: 0;
          top: 50%;
          transform: translateY(-50%);
          width: 3px;
          height: 50%;
          background: #00d4ff;
          border-radius: 0 3px 3px 0;
          box-shadow: 0 0 20px rgba(0,212,255,0.5);
        }
        .nav-link .nav-icon {
          flex-shrink: 0;
          width: 18px;
          height: 18px;
          transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
          position: relative;
          z-index: 1;
        }
        .nav-link:hover .nav-icon {
          transform: scale(1.1) rotate(-4deg);
        }
        .nav-link.active .nav-icon {
          filter: drop-shadow(0 0 8px rgba(0,212,255,0.4));
        }
        .nav-link .nav-label {
          position: relative;
          z-index: 1;
          font-size: 13px;
          transition: all 0.3s ease;
        }
        .nav-link.active .nav-label {
          background: linear-gradient(90deg, #00d4ff, #a78bfa);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .group-header {
          padding: 6px 12px;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #3a4a60;
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
          border-radius: 8px;
        }
        .group-header:hover {
          color: #5a6a80;
          background: rgba(0,212,255,0.03);
          transform: translateX(4px);
        }
        .group-header .group-icon {
          flex-shrink: 0;
          width: 16px;
          height: 16px;
          transition: transform 0.3s ease;
        }
        .group-header .group-chevron {
          margin-left: auto;
          transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
          width: 14px;
          height: 14px;
        }
        .group-header .group-chevron.open {
          transform: rotate(180deg);
        }
        .group-items {
          overflow: hidden;
          transition: max-height 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s ease;
        }
        .group-items.closed {
          max-height: 0 !important;
          opacity: 0;
        }
        .group-items.open {
          opacity: 1;
        }
        .collapse-btn {
          width: 28px;
          height: 28px;
          border-radius: 8px;
          border: 1px solid rgba(0,212,255,0.06);
          background: transparent;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #5a6a80;
          transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
          flex-shrink: 0;
        }
        .collapse-btn:hover {
          background: rgba(0,212,255,0.06);
          color: #00d4ff;
          border-color: rgba(0,212,255,0.15);
          transform: rotate(180deg) scale(1.05);
          box-shadow: 0 0 30px rgba(0,212,255,0.05);
        }
        .logout-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 28px;
          height: 28px;
          border-radius: 8px;
          border: 1px solid rgba(255,60,120,0.08);
          background: transparent;
          color: #ff3c78;
          transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
          cursor: pointer;
          flex-shrink: 0;
        }
        .logout-btn:hover {
          background: rgba(255,60,120,0.08);
          border-color: rgba(255,60,120,0.2);
          transform: scale(1.1) rotate(-10deg);
          box-shadow: 0 0 30px rgba(255,60,120,0.05);
        }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(0,212,255,0.08); border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(0,212,255,0.15); }
      `}</style>

      <div className="sidebar-scan" />
      <div className="glow-orb glow-orb-top" />
      <div className="glow-orb glow-orb-bottom" />

      <div className="p-3 border-b border-cyan-500/5 flex items-center justify-between flex-shrink-0 relative z-10">
        <div className="flex items-center gap-3">
          <div className="logo-3d">
            <div className="logo-3d-glow" />
            <div className="logo-3d-inner" style={{ transform: `rotateX(${rotation * 0.3}deg) rotateY(${rotation}deg)` }}>
              <div className="logo-face logo-front">E</div>
              <div className="logo-face logo-back">F</div>
              <div className="logo-face logo-right">⚡</div>
              <div className="logo-face logo-left">🚀</div>
              <div className="logo-face logo-top">✨</div>
              <div className="logo-face logo-bottom">🎯</div>
            </div>
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <div className="logo-title">EduFlow</div>
              <div className="logo-sub">{user.role}</div>
            </div>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              localStorage.removeItem('accessToken');
              localStorage.removeItem('auth-storage');
              window.location.href = '/auth/login';
            }}
            className="logout-btn"
            title="Chiqish"
          >
            <ArrowRightOnRectangleIcon className="w-4 h-4" />
          </button>
          <button onClick={() => setCollapsed(!collapsed)} className="collapse-btn">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              {collapsed ? <path d="M9 18l6-6-6-6" /> : <path d="M15 18l-6-6 6-6" />}
            </svg>
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="px-3 py-3 border-b border-cyan-500/5 flex-shrink-0 relative z-10">
          <div className="flex items-center gap-3 group">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs text-white flex-shrink-0 transition-all duration-300 group-hover:scale-105 group-hover:rotate-3"
              style={{
                background: roleGradient,
                boxShadow: `0 4px 15px ${roleColor}22`,
              }}
            >
              {user.firstName?.[0]}{user.lastName?.[0]}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-gray-200 truncate group-hover:text-white transition-colors">
                {user.firstName} {user.lastName}
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  className="w-1.5 h-1.5 rounded-full animate-pulse"
                  style={{
                    background: roleColor,
                    boxShadow: `0 0 8px ${roleColor}`,
                  }}
                />
                <span className="text-[10px] font-mono" style={{ color: roleColor, opacity: 0.7 }}>
                  {user.role}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto relative z-10">
        {filteredNavigation.map((item, index) => {
          if (!isGroup(item)) {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  nav-link
                  ${active ? 'active' : ''}
                  ${collapsed ? 'justify-center' : ''}
                `}
                title={collapsed ? item.name : undefined}
              >
                {active && (
                  <div
                    className="absolute inset-0 rounded-xl"
                    style={{
                      background: `radial-gradient(circle at 50% 50%, ${roleColor}08, transparent 70%)`,
                    }}
                  />
                )}
                <Icon
                  className={`
                    nav-icon
                    ${active ? 'text-cyan-400' : 'text-gray-500 group-hover:text-gray-300'}
                  `}
                  style={active ? { filter: `drop-shadow(0 0 8px ${roleColor}33)` } : {}}
                />
                {!collapsed && <span className="nav-label">{item.name}</span>}
              </Link>
            );
          }

          const isOpen = openGroups[item.name] || false;
          const Icon = item.icon;

          if (collapsed) {
            return item.items.map(sub => {
              const active = isActive(sub.href);
              const SubIcon = sub.icon;
              return (
                <Link
                  key={sub.href}
                  href={sub.href}
                  className={`
                    nav-link justify-center
                    ${active ? 'active' : ''}
                  `}
                  title={sub.name}
                >
                  <SubIcon
                    className={`
                      nav-icon
                      ${active ? 'text-cyan-400' : 'text-gray-500 hover:text-gray-300'}
                    `}
                    style={active ? { filter: `drop-shadow(0 0 8px ${roleColor}33)` } : {}}
                  />
                </Link>
              );
            });
          }

          return (
            <div key={item.name} className="space-y-0.5">
              <button
                onClick={() => toggleGroup(item.name)}
                className="group-header w-full"
              >
                <Icon className="group-icon" style={{ color: isOpen ? roleColor : '#3a4a60' }} />
                <span style={{ color: isOpen ? roleColor : '#3a4a60' }}>
                  {item.name}
                </span>
                <ChevronDownIcon className={`group-chevron ${isOpen ? 'open' : ''}`} />
              </button>

              <div
                className={`group-items ${isOpen ? 'open' : 'closed'}`}
                style={{ maxHeight: isOpen ? `${item.items.length * 42}px` : 0 }}
              >
                {item.items.map(sub => {
                  const active = isActive(sub.href);
                  const SubIcon = sub.icon;
                  return (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      className={`
                        nav-link pl-11
                        ${active ? 'active' : ''}
                      `}
                    >
                      {active && (
                        <div
                          className="absolute inset-0 rounded-xl"
                          style={{
                            background: `radial-gradient(circle at 50% 50%, ${roleColor}06, transparent 70%)`,
                          }}
                        />
                      )}
                      <SubIcon
                        className={`
                          nav-icon
                          ${active ? 'text-cyan-400' : 'text-gray-500 group-hover:text-gray-300'}
                        `}
                        style={active ? { filter: `drop-shadow(0 0 8px ${roleColor}33)` } : {}}
                      />
                      <span className="nav-label">{sub.name}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {!collapsed && (
        <div className="p-3 border-t border-cyan-500/5 flex-shrink-0 relative z-10">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-cyan-500/5 border border-cyan-500/10">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
            </span>
            <span className="text-[10px] text-gray-500 font-mono">Online</span>
            <span className="ml-auto text-[10px] text-gray-600 font-mono">
              {new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}