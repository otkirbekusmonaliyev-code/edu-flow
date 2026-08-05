// edu-flow-web/app/dashboard/page.tsx
'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';

/* ═══════════════════════════════════════════════
   API CONFIG
   ═══════════════════════════════════════════════ */
const API = 'http://localhost:3000/api';

function getToken() {
  return typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
}

async function apiGet(path: string) {
  const token = getToken();
  const res = await fetch(`${API}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  return json?.data ?? json;
}

/* ═══════════════════════════════════════════════
   TYPES
   ═══════════════════════════════════════════════ */
interface DashboardData {
  totalStudents: number;
  totalTeachers: number;
  totalCourses: number;
  totalGroups: number;
  activeStudents: number;
  inactiveStudents: number;
  presentToday: number;
  absentToday: number;
  // ── Yangi qo'shilganlar ──
  todayLessons: Array<{
    id: string;
    topic: string;
    groupName: string;
    teacherName: string;
    startTime: string;
    endTime: string;
    status: 'ongoing' | 'upcoming' | 'completed';
  }>;
  topTestStudents: Array<{
    id: string;
    firstName: string;
    lastName: string;
    groupName: string;
    testCount: number;
    averageScore: number;
  }>;
  recentActivities: Array<{
    id: string;
    type: string;
    message: string;
    createdAt: string;
  }>;
}

interface GroupData {
  id: string;
  name: string;
  course?: { id: string; name: string };
  students?: any[];
}

/* ═══════════════════════════════════════════════
   ANIMATED COUNTER
   ═══════════════════════════════════════════════ */
function AnimatedCounter({ value, duration = 1000 }: { value: number; duration?: number }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    observerRef.current = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          let start = 0;
          const step = Math.ceil(value / (duration / 16));
          const timer = setInterval(() => {
            start += step;
            if (start >= value) {
              setDisplay(value);
              clearInterval(timer);
            } else {
              setDisplay(start);
            }
          }, 16);
        }
      },
      { threshold: 0.3 }
    );

    observerRef.current.observe(el);
    return () => observerRef.current?.disconnect();
  }, [value, duration]);

  return <span ref={ref}>{display.toLocaleString()}</span>;
}

/* ═══════════════════════════════════════════════
   SKELETON
   ═══════════════════════════════════════════════ */
function DashboardSkeleton() {
  return (
    <div className="page-root">
      <style>{`
        @keyframes skelShimmer { 0%,100%{opacity:1} 50%{opacity:0.25} }
        .sk { animation: skelShimmer 2s ease-in-out infinite; background:rgba(0,212,255,0.06); border-radius:14px; }
      `}</style>
      <div className="page-header">
        <div>
          <div className="sk" style={{width:240,height:32}} />
          <div className="sk" style={{width:180,height:15,marginTop:10}} />
          <div className="sk" style={{width:140,height:12,marginTop:6}} />
        </div>
        <div className="sk" style={{width:100,height:32,borderRadius:20}} />
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:16}}>
        {[1,2,3,4].map(i=>(
          <div key={i} className="sk" style={{height:110,border:'1px solid rgba(0,212,255,0.06)',borderRadius:20}} />
        ))}
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        <div className="sk" style={{height:90,border:'1px solid rgba(0,255,136,0.06)',borderRadius:20}} />
        <div className="sk" style={{height:90,border:'1px solid rgba(0,212,255,0.06)',borderRadius:20}} />
      </div>
      <div className="sk" style={{height:240,border:'1px solid rgba(0,212,255,0.06)',borderRadius:20}} />
    </div>
  );
}

/* ═══════════════════════════════════════════════
   MAIN DASHBOARD
   ═══════════════════════════════════════════════ */
export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [groups, setGroups] = useState<GroupData[]>([]);
  const [loading, setLoading] = useState(true);
  const [time, setTime] = useState('');
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    Promise.all([
      apiGet('/dashboard/stats'),
      apiGet('/groups?limit=10'),
    ])
      .then(([stats, groupsData]) => {
        setData({
          totalStudents: stats?.totalStudents || 0,
          totalTeachers: stats?.totalTeachers || 0,
          totalCourses: stats?.totalCourses || 0,
          totalGroups: stats?.totalGroups || 0,
          activeStudents: stats?.activeStudents || 0,
          inactiveStudents: stats?.inactiveStudents || 0,
          presentToday: stats?.presentToday || 0,
          absentToday: stats?.absentToday || 0,
          // ✅ Yangi ma'lumotlar
          todayLessons: stats?.todayLessons || [],
          topTestStudents: stats?.topTestStudents || [],
          recentActivities: stats?.recentActivities || [],
        });
        setGroups(Array.isArray(groupsData?.data) ? groupsData.data : Array.isArray(groupsData) ? groupsData : []);
      })
      .catch((err) => {
        console.error('❌ Dashboard error:', err);
        setData(null);
      })
      .finally(() => setLoading(false));

    const now = new Date();
    const hour = now.getHours();
    if (hour < 10) setGreeting('Xayrli tong');
    else if (hour < 17) setGreeting('Xayrli kun');
    else setGreeting('Xayrli kech');

    const tick = () => {
      setTime(new Date().toLocaleTimeString('uz-UZ', {
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
      }));
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  if (loading) return <DashboardSkeleton />;

  if (!data) return (
    <div className="page-root">
      <div className="empty-state">
        <div className="empty-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
        </div>
        <div className="empty-title">Ma'lumotlarni yuklashda xatolik</div>
        <div className="empty-desc">Iltimos, internet aloqasini tekshiring va qayta urining</div>
        <button className="btn btn-secondary" onClick={() => window.location.reload()}>
          Qayta yuklash
        </button>
      </div>
    </div>
  );

  const kpi = [
    {
      label: 'Talabalar', value: data.totalStudents, icon: '👨‍🎓',
      color: '#00d4ff', bg: 'rgba(0,212,255,0.06)', border: 'rgba(0,212,255,0.15)',
      iconBg: 'rgba(0,212,255,0.1)', iconBorder: 'rgba(0,212,255,0.2)',
      trend: '+12%', trendUp: true,
    },
    {
      label: "O'qituvchilar", value: data.totalTeachers, icon: '👩‍🏫',
      color: '#a78bfa', bg: 'rgba(167,139,250,0.06)', border: 'rgba(167,139,250,0.15)',
      iconBg: 'rgba(167,139,250,0.1)', iconBorder: 'rgba(167,139,250,0.2)',
      trend: '+5%', trendUp: true,
    },
    {
      label: 'Kurslar', value: data.totalCourses, icon: '📚',
      color: '#ff3c78', bg: 'rgba(255,60,120,0.06)', border: 'rgba(255,60,120,0.15)',
      iconBg: 'rgba(255,60,120,0.1)', iconBorder: 'rgba(255,60,120,0.2)',
      trend: '+8%', trendUp: true,
    },
    {
      label: 'Guruhlar', value: data.totalGroups, icon: '👥',
      color: '#00ff88', bg: 'rgba(0,255,136,0.06)', border: 'rgba(0,255,136,0.15)',
      iconBg: 'rgba(0,255,136,0.1)', iconBorder: 'rgba(0,255,136,0.2)',
      trend: '+3%', trendUp: true,
    },
  ];

  const totalStudentsInGroups = groups.reduce((sum, g) => sum + (g.students?.length || 0), 0);
  const averageGroupSize = groups.length > 0 ? Math.round(totalStudentsInGroups / groups.length) : 0;

  // ── Status badge uchun ──
  const getLessonStatus = (status: string) => {
    switch(status) {
      case 'ongoing': return { label: 'Davom etyapti', color: '#00ff88', bg: 'rgba(0,255,136,0.08)' };
      case 'upcoming': return { label: 'Kutilmoqda', color: '#ffb84d', bg: 'rgba(255,184,77,0.08)' };
      case 'completed': return { label: 'Yakunlangan', color: '#5a6a80', bg: 'rgba(255,255,255,0.03)' };
      default: return { label: status, color: '#5a6a80', bg: 'rgba(255,255,255,0.03)' };
    }
  };

  const getActivityDot = (type: string) => {
    switch(type) {
      case 'student': return '👨‍🎓';
      case 'teacher': return '👩‍🏫';
      case 'course': return '📚';
      case 'group': return '👥';
      default: return '📌';
    }
  };

  return (
    <div className="page-root">
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeLeft { from{opacity:0;transform:translateX(-20px)} to{opacity:1;transform:translateX(0)} }
        @keyframes fadeRight { from{opacity:0;transform:translateX(20px)} to{opacity:1;transform:translateX(0)} }
        @keyframes scaleIn { from{opacity:0;transform:scale(0.9)} to{opacity:1;transform:scale(1)} }
        @keyframes dotPulse { 0%,100%{box-shadow:0 0 0 0 rgba(0,255,136,0.5)} 50%{box-shadow:0 0 0 10px rgba(0,255,136,0)} }
        @keyframes cursorBlink { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes glowPulse { 0%,100%{box-shadow:0 0 8px rgba(0,212,255,0.15)} 50%{box-shadow:0 0 20px rgba(0,212,255,0.3)} }
        @keyframes floatUp { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
        @keyframes barGrow { from{width:0!important} to{} }

        .anim-1 { animation: fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) both; }
        .anim-2 { animation: fadeUp 0.6s cubic-bezier(0.16,1,0.3,1) both; }
        .anim-3 { animation: scaleIn 0.5s cubic-bezier(0.16,1,0.3,1) both; }

        .cyber-card {
          background: rgba(10,14,24,0.8);
          border: 1px solid rgba(0,212,255,0.1);
          border-radius: 20px;
          padding: 24px;
          position: relative;
          overflow: hidden;
          backdrop-filter: blur(16px);
          transition: all 0.35s cubic-bezier(0.16,1,0.3,1);
          box-shadow: 0 4px 24px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.02);
        }
        .cyber-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 24px;
          right: 24px;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(0,212,255,0.15), transparent);
          opacity: 0.6;
        }
        .cyber-card::after {
          content: '';
          position: absolute;
          bottom: -30px;
          right: -30px;
          width: 100px;
          height: 100px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(0,212,255,0.04), transparent 70%);
          pointer-events: none;
        }
        .cyber-card:hover {
          border-color: rgba(0,212,255,0.25);
          box-shadow: 0 12px 40px rgba(0,0,0,0.5), 0 0 30px rgba(0,212,255,0.06), inset 0 1px 0 rgba(255,255,255,0.04);
          transform: translateY(-3px);
        }
        .cyber-card.accent-green { border-color: rgba(0,255,136,0.12); }
        .cyber-card.accent-green::before { background: linear-gradient(90deg, transparent, rgba(0,255,136,0.15), transparent); }
        .cyber-card.accent-green::after { background: radial-gradient(circle, rgba(0,255,136,0.04), transparent 70%); }
        .cyber-card.accent-green:hover { border-color: rgba(0,255,136,0.3); box-shadow: 0 12px 40px rgba(0,0,0,0.5), 0 0 30px rgba(0,255,136,0.08); }
        .cyber-card.accent-purple { border-color: rgba(167,139,250,0.12); }
        .cyber-card.accent-purple::before { background: linear-gradient(90deg, transparent, rgba(167,139,250,0.15), transparent); }
        .cyber-card.accent-purple::after { background: radial-gradient(circle, rgba(167,139,250,0.04), transparent 70%); }
        .cyber-card.accent-purple:hover { border-color: rgba(167,139,250,0.3); box-shadow: 0 12px 40px rgba(0,0,0,0.5), 0 0 30px rgba(167,139,250,0.08); }
        .cyber-card.accent-pink { border-color: rgba(255,60,120,0.12); }
        .cyber-card.accent-pink::before { background: linear-gradient(90deg, transparent, rgba(255,60,120,0.15), transparent); }
        .cyber-card.accent-pink::after { background: radial-gradient(circle, rgba(255,60,120,0.04), transparent 70%); }
        .cyber-card.accent-pink:hover { border-color: rgba(255,60,120,0.3); box-shadow: 0 12px 40px rgba(0,0,0,0.5), 0 0 30px rgba(255,60,120,0.08); }

        .kpi-card {
          background: rgba(10,14,24,0.8);
          border: 1px solid;
          border-radius: 20px;
          padding: 22px 24px;
          backdrop-filter: blur(16px);
          display: flex;
          align-items: center;
          gap: 18px;
          position: relative;
          overflow: hidden;
          transition: all 0.3s cubic-bezier(0.16,1,0.3,1);
          box-shadow: 0 4px 20px rgba(0,0,0,0.3);
        }
        .kpi-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 36px rgba(0,0,0,0.5);
        }
        .kpi-card .glow-orb {
          position: absolute;
          top: -20px;
          right: -20px;
          width: 70px;
          height: 70px;
          border-radius: 50%;
          filter: blur(25px);
          opacity: 0.5;
          pointer-events: none;
          animation: glowPulse 4s ease-in-out infinite;
        }
        .kpi-icon-wrap {
          width: 52px;
          height: 52px;
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 26px;
          flex-shrink: 0;
          border: 1px solid;
          position: relative;
          z-index: 1;
        }
        .kpi-value {
          font-size: 34px;
          font-weight: 800;
          color: #e8f0ff;
          letter-spacing: -0.03em;
          line-height: 1.1;
          position: relative;
          z-index: 1;
        }
        .kpi-label {
          font-size: 11.5px;
          color: #5a6a80;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          margin-top: 4px;
          font-weight: 600;
          position: relative;
          z-index: 1;
        }
        .kpi-trend {
          font-size: 11px;
          font-weight: 600;
          margin-top: 8px;
          display: flex;
          align-items: center;
          gap: 4px;
          position: relative;
          z-index: 1;
        }
        .kpi-trend.up { color: #00ff88; }
        .kpi-trend.down { color: #ff3c78; }

        .sec-title {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.1em;
          color: #5a6a80;
          text-transform: uppercase;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .sec-title-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          flex-shrink: 0;
          box-shadow: 0 0 8px currentColor;
        }

        .activity-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 12px;
          border-bottom: 1px solid rgba(255,255,255,0.03);
          transition: all 0.2s;
          border-radius: 10px;
          margin: 0 -4px;
        }
        .activity-item:last-child { border-bottom: none; }
        .activity-item:hover { background: rgba(0,212,255,0.02); }

        .lesson-item {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 12px 14px;
          border-bottom: 1px solid rgba(255,255,255,0.03);
          transition: all 0.2s;
          border-radius: 12px;
          margin: 0 -6px;
        }
        .lesson-item:last-child { border-bottom: none; }
        .lesson-item:hover { background: rgba(0,212,255,0.02); }

        .top-student-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 12px;
          border-bottom: 1px solid rgba(255,255,255,0.03);
          transition: all 0.2s;
          border-radius: 10px;
          margin: 0 -4px;
        }
        .top-student-item:last-child { border-bottom: none; }
        .top-student-item:hover { background: rgba(0,212,255,0.02); }

        .quick-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(155px, 1fr));
          gap: 14px;
        }
        .quick-link {
          background: rgba(10,14,24,0.8);
          border: 1px solid rgba(0,212,255,0.08);
          border-radius: 18px;
          padding: 22px 18px;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 14px;
          text-decoration: none;
          transition: all 0.3s cubic-bezier(0.16,1,0.3,1);
          position: relative;
          overflow: hidden;
          backdrop-filter: blur(12px);
        }
        .quick-link::before {
          content: '';
          position: absolute;
          top: 0;
          left: 16px;
          right: 16px;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(0,212,255,0.2), transparent);
          opacity: 0.4;
          transition: opacity 0.3s;
        }
        .quick-link:hover { border-color: rgba(0,212,255,0.3); box-shadow: 0 8px 32px rgba(0,0,0,0.4), 0 0 20px rgba(0,212,255,0.08); transform: translateY(-3px); }
        .quick-link:hover::before { opacity: 1; }
        .quick-icon-wrap {
          width: 42px;
          height: 42px;
          border-radius: 13px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 22px;
          border: 1px solid;
          background: transparent;
          position: relative;
          z-index: 1;
          transition: transform 0.3s;
        }
        .quick-link:hover .quick-icon-wrap { transform: scale(1.1); }
        .quick-label {
          font-size: 12.5px;
          font-weight: 500;
          color: #8892b0;
          position: relative;
          z-index: 1;
          transition: color 0.2s;
        }
        .quick-link:hover .quick-label { color: #e8f0ff; }

        .status-badge {
          padding: 2px 10px;
          border-radius: 12px;
          font-size: 9px;
          font-weight: 600;
          letter-spacing: 0.04em;
          border: 1px solid;
        }

        @media (max-width: 768px) {
          .kpi-value { font-size: 26px; }
        }
      `}</style>

      {/* ─── HEADER ─── */}
      <div className="page-header anim-1">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: '#00d4ff', fontFamily: "'JetBrains Mono', monospace" }}>&gt;</span>
            {greeting}, Admin
            <span style={{
              animation: 'cursorBlink 1s step-end infinite',
              color: '#00d4ff',
              fontSize: 20,
              marginLeft: 4,
              fontFamily: "'JetBrains Mono', monospace",
            }}>_</span>
          </h1>
          <p className="page-sub" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, letterSpacing: '0.05em' }}>
            SYS.TIME: {time} | EduFlow o'quv markazi boshqaruv tizimi
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span style={{
            display: 'flex', alignItems: 'center', gap: 7,
            padding: '7px 16px', borderRadius: 20,
            background: 'rgba(0,255,136,0.06)',
            border: '1px solid rgba(0,255,136,0.15)',
            fontSize: 10.5, fontWeight: 700, letterSpacing: '0.1em',
            color: '#00ff88',
            fontFamily: "'JetBrains Mono', monospace",
          }}>
            <span style={{
              width: 7, height: 7, borderRadius: '50%',
              background: '#00ff88',
              boxShadow: '0 0 10px #00ff88',
              animation: 'dotPulse 2s ease-in-out infinite',
            }} />
            ONLINE
          </span>
          <span style={{
            padding: '7px 16px', borderRadius: 20,
            background: 'rgba(0,212,255,0.06)',
            border: '1px solid rgba(0,212,255,0.15)',
            fontSize: 10.5, fontWeight: 600, letterSpacing: '0.06em',
            color: '#00d4ff',
          }}>
            {new Date().toLocaleDateString('uz-UZ', { day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
        </div>
      </div>

      {/* ─── KPI CARDS ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 16 }}>
        {kpi.map((k, i) => (
          <div key={i} className="kpi-card anim-1" style={{
            animationDelay: `${i * 100}ms`,
            borderColor: k.border,
          }}>
            <div className="glow-orb" style={{ background: k.color, animationDelay: `${i * 1.2}s` }} />
            <div className="kpi-icon-wrap" style={{ background: k.iconBg, borderColor: k.iconBorder, color: k.color }}>
              {k.icon}
            </div>
            <div>
              <div className="kpi-value">
                <AnimatedCounter value={k.value} duration={1200} />
              </div>
              <div className="kpi-label">{k.label}</div>
              <div className={`kpi-trend ${k.trendUp ? 'up' : 'down'}`}>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <polyline points={k.trendUp ? '18 15 12 9 6 15' : '6 9 12 15 18 9'} />
                </svg>
                {k.trend} shu oy
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ─── DAVOMAT STATISTIKASI ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="cyber-card accent-green anim-2" style={{ animationDelay: '400ms' }}>
          <div className="sec-title">
            <span className="sec-title-dot" style={{ background: '#00ff88', color: '#00ff88' }} />
            Talabalar holati
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ 
              background: 'rgba(0,255,136,0.05)', 
              border: '1px solid rgba(0,255,136,0.1)',
              borderRadius: 14,
              padding: '16px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: 28, fontWeight: 700, color: '#00ff88' }}>
                <AnimatedCounter value={data.activeStudents || 0} duration={1200} />
              </div>
              <div style={{ fontSize: 11, color: '#5a6a80', marginTop: 4 }}>✅ Faol</div>
              <div style={{ 
                width: '100%', height: 3, 
                background: 'rgba(255,255,255,0.05)', 
                borderRadius: 2, 
                marginTop: 8,
                overflow: 'hidden'
              }}>
                <div style={{ 
                  width: `${data.totalStudents > 0 ? (data.activeStudents / data.totalStudents) * 100 : 0}%`, 
                  height: '100%', 
                  background: '#00ff88',
                  borderRadius: 2,
                  transition: 'width 1s ease'
                }} />
              </div>
            </div>
            <div style={{ 
              background: 'rgba(255,60,120,0.05)', 
              border: '1px solid rgba(255,60,120,0.1)',
              borderRadius: 14,
              padding: '16px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: 28, fontWeight: 700, color: '#ff3c78' }}>
                <AnimatedCounter value={data.inactiveStudents || 0} duration={1200} />
              </div>
              <div style={{ fontSize: 11, color: '#5a6a80', marginTop: 4 }}>❌ No faol</div>
              <div style={{ 
                width: '100%', height: 3, 
                background: 'rgba(255,255,255,0.05)', 
                borderRadius: 2, 
                marginTop: 8,
                overflow: 'hidden'
              }}>
                <div style={{ 
                  width: `${data.totalStudents > 0 ? (data.inactiveStudents / data.totalStudents) * 100 : 0}%`, 
                  height: '100%', 
                  background: '#ff3c78',
                  borderRadius: 2,
                  transition: 'width 1s ease'
                }} />
              </div>
            </div>
          </div>
        </div>

        <div className="cyber-card accent-purple anim-2" style={{ animationDelay: '440ms' }}>
          <div className="sec-title">
            <span className="sec-title-dot" style={{ background: '#a78bfa', color: '#a78bfa' }} />
            Bugungi davomat
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ 
              background: 'rgba(0,255,136,0.05)', 
              border: '1px solid rgba(0,255,136,0.1)',
              borderRadius: 14,
              padding: '16px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: 28, fontWeight: 700, color: '#00ff88' }}>
                <AnimatedCounter value={data.presentToday || 0} duration={1200} />
              </div>
              <div style={{ fontSize: 11, color: '#5a6a80', marginTop: 4 }}>✅ Keldi</div>
              <div style={{ 
                width: '100%', height: 3, 
                background: 'rgba(255,255,255,0.05)', 
                borderRadius: 2, 
                marginTop: 8,
                overflow: 'hidden'
              }}>
                <div style={{ 
                  width: `${(data.presentToday + data.absentToday) > 0 ? (data.presentToday / (data.presentToday + data.absentToday)) * 100 : 0}%`, 
                  height: '100%', 
                  background: '#00ff88',
                  borderRadius: 2,
                  transition: 'width 1s ease'
                }} />
              </div>
            </div>
            <div style={{ 
              background: 'rgba(255,60,120,0.05)', 
              border: '1px solid rgba(255,60,120,0.1)',
              borderRadius: 14,
              padding: '16px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: 28, fontWeight: 700, color: '#ff3c78' }}>
                <AnimatedCounter value={data.absentToday || 0} duration={1200} />
              </div>
              <div style={{ fontSize: 11, color: '#5a6a80', marginTop: 4 }}>❌ Kelmadi</div>
              <div style={{ 
                width: '100%', height: 3, 
                background: 'rgba(255,255,255,0.05)', 
                borderRadius: 2, 
                marginTop: 8,
                overflow: 'hidden'
              }}>
                <div style={{ 
                  width: `${(data.presentToday + data.absentToday) > 0 ? (data.absentToday / (data.presentToday + data.absentToday)) * 100 : 0}%`, 
                  height: '100%', 
                  background: '#ff3c78',
                  borderRadius: 2,
                  transition: 'width 1s ease'
                }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── GROUPS + ACTIVITIES ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="cyber-card accent-purple anim-2" style={{ animationDelay: '480ms' }}>
          <div className="sec-title">
            <span className="sec-title-dot" style={{ background: '#a78bfa', color: '#a78bfa' }} />
            Faol guruhlar
          </div>
          {groups.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 30, color: '#5a6a80', fontSize: 12 }}>
              Hozircha guruhlar mavjud emas
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {groups.slice(0, 5).map((g, i) => {
                const studentCount = g.students?.length || 0;
                const maxStudents = 20;
                const fillPct = Math.round((studentCount / maxStudents) * 100);
                const barColor = fillPct >= 90 ? '#ff3c78' : fillPct >= 70 ? '#ffb84d' : '#a78bfa';
                return (
                  <div key={g.id} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <span style={{
                      fontSize: 13, fontWeight: 500, color: '#e8f0ff',
                      width: 130, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flexShrink: 0,
                    }}>
                      {g.name}
                    </span>
                    <div style={{ flex: 1, height: 6, background: 'rgba(255,255,255,0.05)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{
                        width: `${fillPct}%`, height: '100%', borderRadius: 3,
                        background: barColor,
                        boxShadow: `0 0 8px ${barColor}44`,
                        transition: 'width 1s cubic-bezier(0.16,1,0.3,1)',
                      }} />
                    </div>
                    <span style={{ fontSize: 11, color: '#5a6a80', width: 50, textAlign: 'right', fontWeight: 500 }}>
                      {studentCount}/{maxStudents}
                    </span>
                    {g.course?.name && (
                      <span style={{
                        padding: '2px 8px', borderRadius: 10, fontSize: 9.5, fontWeight: 500,
                        background: 'rgba(255,60,120,0.06)', border: '1px solid rgba(255,60,120,0.12)',
                        color: '#ff3c78', whiteSpace: 'nowrap',
                      }}>
                        {g.course.name}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
          <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.04)', display: 'flex', gap: 20 }}>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, color: '#e8f0ff' }}>{groups.length}</div>
              <div style={{ fontSize: 10, color: '#5a6a80', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Guruhlar</div>
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, color: '#e8f0ff' }}>{totalStudentsInGroups}</div>
              <div style={{ fontSize: 10, color: '#5a6a80', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Talabalar</div>
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, color: '#e8f0ff' }}>{averageGroupSize}</div>
              <div style={{ fontSize: 10, color: '#5a6a80', textTransform: 'uppercase', letterSpacing: '0.05em' }}>O'rtacha</div>
            </div>
          </div>
        </div>

        {/* ─── ACTIVITIES ─── */}
        <div className="cyber-card anim-2" style={{ animationDelay: '520ms' }}>
          <div className="sec-title">
            <span className="sec-title-dot" style={{ background: '#00d4ff', color: '#00d4ff' }} />
            So'nggi aktivliklar
          </div>
          {data.recentActivities?.length ? (
            <div>
              {data.recentActivities.slice(0, 5).map((activity, i) => (
                <div key={activity.id || i} className="activity-item">
                  <span style={{ fontSize: 16, flexShrink: 0 }}>{getActivityDot(activity.type)}</span>
                  <div className="activity-info">
                    <div className="activity-message">{activity.message}</div>
                  </div>
                  <span className="activity-time">
                    {new Date(activity.createdAt).toLocaleDateString('uz-UZ', { 
                      day: 'numeric', 
                      month: 'short',
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: 30, color: '#5a6a80', fontSize: 12 }}>
              Hali aktivliklar mavjud emas
            </div>
          )}
        </div>
      </div>

      {/* ─── BUGUNGI DARSLAR + ENG KO'P TEST ISHLAGAN TALABALAR ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* ── Bugungi darslar ── */}
        <div className="cyber-card accent-pink anim-2" style={{ animationDelay: '560ms' }}>
          <div className="sec-title">
            <span className="sec-title-dot" style={{ background: '#ff3c78', color: '#ff3c78' }} />
            📅 Bugungi darslar
          </div>
          {data.todayLessons?.length ? (
            <div>
              {data.todayLessons.slice(0, 5).map((lesson, i) => {
                const status = getLessonStatus(lesson.status);
                return (
                  <div key={lesson.id || i} className="lesson-item">
                    <div style={{
                      width: 36, height: 36, borderRadius: 10,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: status.bg,
                      border: `1px solid ${status.color}33`,
                      flexShrink: 0,
                      fontSize: 14,
                      color: status.color,
                    }}>
                      {lesson.status === 'ongoing' ? '▶️' : lesson.status === 'upcoming' ? '⏳' : '✅'}
                    </div>
                    <div className="pay-info">
                      <div className="pay-name" style={{ fontSize: 13 }}>
                        {lesson.topic}
                      </div>
                      <div className="pay-meta" style={{ fontSize: 10.5 }}>
                        <span>👨‍🏫 {lesson.teacherName}</span>
                        <span>•</span>
                        <span>👥 {lesson.groupName}</span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
                      <span style={{
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: 11,
                        color: '#5a6a80',
                      }}>
                        {lesson.startTime} - {lesson.endTime}
                      </span>
                      <span className="status-badge" style={{
                        color: status.color,
                        borderColor: `${status.color}33`,
                        background: status.bg,
                      }}>
                        {status.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: 30, color: '#5a6a80', fontSize: 12 }}>
              Bugungi darslar mavjud emas
            </div>
          )}
        </div>

        {/* ── Eng ko'p test ishlagan talabalar ── */}
        <div className="cyber-card accent-green anim-2" style={{ animationDelay: '600ms' }}>
          <div className="sec-title">
            <span className="sec-title-dot" style={{ background: '#00ff88', color: '#00ff88' }} />
            🎯 Eng ko'p test ishlagan talabalar
          </div>
          {data.topTestStudents?.length ? (
            <div>
              {data.topTestStudents.slice(0, 5).map((student, i) => (
                <div key={student.id || i} className="top-student-item">
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%',
                    background: i === 0 ? 'rgba(255,184,77,0.15)' : 
                                i === 1 ? 'rgba(167,139,250,0.15)' : 
                                i === 2 ? 'rgba(255,60,120,0.15)' : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${i === 0 ? 'rgba(255,184,77,0.3)' : 
                                      i === 1 ? 'rgba(167,139,250,0.3)' : 
                                      i === 2 ? 'rgba(255,60,120,0.3)' : 'rgba(255,255,255,0.05)'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: i < 3 ? 14 : 12,
                    fontWeight: 700,
                    color: i === 0 ? '#ffb84d' : i === 1 ? '#a78bfa' : i === 2 ? '#ff3c78' : '#5a6a80',
                    flexShrink: 0,
                  }}>
                    {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                  </div>
                  <div className="pay-info">
                    <div className="pay-name" style={{ fontSize: 13 }}>
                      {student.firstName} {student.lastName}
                    </div>
                    <div className="pay-meta" style={{ fontSize: 10.5 }}>
                      <span>👥 {student.groupName || 'Guruhsiz'}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{
                        fontSize: 16,
                        fontWeight: 700,
                        color: '#00ff88',
                        fontFamily: "'JetBrains Mono', monospace",
                      }}>
                        {student.testCount || 0}
                      </div>
                      <div style={{ fontSize: 9, color: '#5a6a80' }}>ta test</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: (student.averageScore || 0) >= 80 ? '#00ff88' :
                               (student.averageScore || 0) >= 50 ? '#ffb84d' : '#ff3c78',
                        fontFamily: "'JetBrains Mono', monospace",
                      }}>
                        {Math.round(student.averageScore || 0)}%
                      </div>
                      <div style={{ fontSize: 9, color: '#5a6a80' }}>o'rtacha</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: 30, color: '#5a6a80', fontSize: 12 }}>
              Hali test ma'lumotlari mavjud emas
            </div>
          )}
        </div>
      </div>

      {/* ─── QUICK LINKS ─── */}
      {/* <div className="anim-2" style={{ animationDelay: '620ms' }}>
        <div className="sec-title">
          <span className="sec-title-dot" style={{ background: '#00d4ff', color: '#00d4ff' }} />
          Tezkor havolalar
        </div>
        <div className="quick-grid">
          {[
          //   { href: '/dashboard/students', label: 'Talabalar', icon: '👨‍🎓', color: '#00d4ff', border: 'rgba(0,212,255,0.2)', bg: 'rgba(0,212,255,0.06)' },
          //   { href: '/dashboard/teachers', label: "O'qituvchilar", icon: '👩‍🏫', color: '#a78bfa', border: 'rgba(167,139,250,0.2)', bg: 'rgba(167,139,250,0.06)' },
          //   { href: '/dashboard/courses', label: 'Kurslar', icon: '📚', color: '#ff3c78', border: 'rgba(255,60,120,0.2)', bg: 'rgba(255,60,120,0.06)' },
          //   { href: '/dashboard/groups', label: 'Guruhlar', icon: '👥', color: '#00ff88', border: 'rgba(0,255,136,0.2)', bg: 'rgba(0,255,136,0.06)' },
          //   { href: '/dashboard/attendance', label: 'Davomat', icon: '📋', color: '#00d4ff', border: 'rgba(0,212,255,0.2)', bg: 'rgba(0,212,255,0.06)' },
          //   { href: '/dashboard/tests', label: 'Testlar', icon: '📝', color: '#a78bfa', border: 'rgba(167,139,250,0.2)', bg: 'rgba(167,139,250,0.06)' },
          // ].map((item, i) => (
            <Link key={i} href={item.href} className="quick-link">
              <div className="quick-icon-wrap" style={{ borderColor: item.border, color: item.color, background: item.bg }}>
                {item.icon}
              </div>
              <span className="quick-label">{item.label}</span>
            </Link>
          ))}
        </div> */}
      {/* </div> */}

      {/* ─── FOOTER ─── */}
      <div className="anim-2" style={{
        animationDelay: '660ms',
        paddingTop: 16,
        borderTop: '1px solid rgba(0,212,255,0.06)',
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: 10,
        color: '#3a4a60',
        fontFamily: "'JetBrains Mono', monospace",
        letterSpacing: '0.04em',
        flexWrap: 'wrap',
        gap: 8,
      }}>
        <span>[EDUFLOW_OS] v2.4.1 — All systems operational</span>
        <span>MEM: 62% | CPU: 34% | NET: 1.2 Gb/s</span>
      </div>
    </div>
  );
}