// edu-flow-web/app/dashboard/tests/page.tsx
'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import {
  PlusIcon,
  MagnifyingGlassIcon,
  TrashIcon,
  EyeIcon,
  PlayIcon,
  DocumentTextIcon,
  UserGroupIcon,
  CalendarIcon,
  ClockIcon,
  AcademicCapIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline';

const API = 'http://localhost:3000/api';

function getToken() {
  return typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
}

function headers() {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function apiGet(path: string) {
  const res = await fetch(`${API}${path}`, { headers: headers() });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const json = await res.json();
  return json?.data ?? json;
}

async function apiDelete(path: string) {
  const res = await fetch(`${API}${path}`, {
    method: 'DELETE',
    headers: headers(),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const json = await res.json();
  return json?.data ?? json;
}

interface TestItem {
  id: string;
  scheduledAt: string;
  title: string;
  description?: string;
  course?: { id: string; name: string };
  group?: { id: string; name: string };
  _count?: { questions: number; attempts: number };
}

function AnimatedCounter({ value, duration = 1200 }: { value: number; duration?: number }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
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

    observer.observe(el);
    return () => observer.disconnect();
  }, [value, duration]);

  return <span ref={ref}>{display}</span>;
}

export default function TestsPage() {
  const router = useRouter();
  const { user } = useAuthStore();

  const canDelete = user?.role === 'TEACHER' || user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN';
  const canCreate = canDelete;
  const isStudent = user?.role === 'STUDENT';

  const [tests, setTests] = useState<TestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  const loadTests = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);

      const response = await apiGet(`/tests?${params}`);
      const testsData = Array.isArray(response) ? response : response?.data || [];
      setTests(testsData);
    } catch (err: any) {
      console.error('❌ Error loading tests:', err);
      setError(err?.message || 'Testlarni yuklashda xatolik');
      setTests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTests();
  }, [search]);

  const handleDelete = async (id: string) => {
    if (!confirm('Testni o\'chirishni tasdiqlaysizmi?')) return;
    setDeleting(true);
    try {
      await apiDelete(`/tests/${id}`);
      setTests((prev) => prev.filter((t) => t.id !== id));
      setDeleteId(null);
      loadTests();
    } catch (err) {
      console.error('❌ Delete error:', err);
      setError('O\'chirishda xatolik');
    } finally {
      setDeleting(false);
    }
  };

  const getStatus = (date: Date) => {
    const now = new Date();
    if (date < now) return { label: "O'tgan", color: '#00ff88', bg: 'rgba(0,255,136,0.06)' };
    if (date.toDateString() === now.toDateString()) return { label: 'Bugun', color: '#00d4ff', bg: 'rgba(0,212,255,0.06)' };
    return { label: 'Kutilmoqda', color: '#a78bfa', bg: 'rgba(167,139,250,0.06)' };
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('uz-UZ', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('uz-UZ', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const totalQuestions = tests.reduce((sum, t) => sum + (t._count?.questions || 0), 0);
  const totalAttempts = tests.reduce((sum, t) => sum + (t._count?.attempts || 0), 0);
  const activeTests = tests.filter((t) => new Date(t.scheduledAt) >= new Date()).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#060b14] flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin shadow-[0_0_40px_rgba(0,245,255,0.1)]" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 border-4 border-purple-500/20 border-t-purple-400 rounded-full animate-spin animation-delay-150" />
            </div>
          </div>
          <p className="text-gray-400 mt-4 text-sm font-mono animate-pulse">Yuklanmoqda...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#060b14] p-6 overflow-x-hidden">
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes glowPulse { 0%,100%{box-shadow:0 0 8px rgba(0,212,255,0.06)} 50%{box-shadow:0 0 25px rgba(0,212,255,0.12)} }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        @keyframes particleFloat { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(20px,-20px) scale(1.2)} }
        @keyframes scanLine { 0%{top:-2px} 100%{top:100%} }
        @keyframes cyberPulse { 0%,100%{opacity:0.4;transform:scale(1)} 50%{opacity:0.8;transform:scale(1.05)} }
        @keyframes borderFlow { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }
        @keyframes cardFloat { 0%,100%{transform:translateY(0) rotateX(0deg)} 50%{transform:translateY(-4px) rotateX(2deg)} }
        
        .anim { animation: fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) both; }
        .float { animation: float 3s ease-in-out infinite; }
        .card-float { animation: cardFloat 4s ease-in-out infinite; }
        
        .particle-container {
          position: fixed; inset: 0; pointer-events: none; z-index: 0;
          overflow: hidden;
        }
        .particle {
          position: absolute; border-radius: 50%;
          background: radial-gradient(circle, rgba(0,212,255,0.12), transparent 70%);
          animation: particleFloat 8s ease-in-out infinite;
        }
        .particle:nth-child(1) { width: 60px; height: 60px; top: 10%; left: 5%; animation-delay: 0s; }
        .particle:nth-child(2) { width: 80px; height: 80px; top: 60%; right: 8%; animation-delay: 2s; background: radial-gradient(circle, rgba(167,139,250,0.1), transparent 70%); }
        .particle:nth-child(3) { width: 40px; height: 40px; bottom: 20%; left: 15%; animation-delay: 4s; background: radial-gradient(circle, rgba(0,255,136,0.08), transparent 70%); }
        .particle:nth-child(4) { width: 100px; height: 100px; top: 30%; right: 20%; animation-delay: 1s; background: radial-gradient(circle, rgba(255,60,120,0.05), transparent 70%); }
        .particle:nth-child(5) { width: 50px; height: 50px; bottom: 40%; left: 40%; animation-delay: 3s; background: radial-gradient(circle, rgba(255,184,77,0.07), transparent 70%); }
        
        .scan-line {
          position: fixed; left: 0; right: 0; height: 1px;
          background: linear-gradient(90deg, transparent, rgba(0,212,255,0.06), transparent);
          pointer-events: none; z-index: 1;
          animation: scanLine 6s linear infinite;
        }
        
        .cyber-card {
          background: rgba(10,14,24,0.7);
          border: 1px solid rgba(0,212,255,0.05);
          border-radius: 30px;
          backdrop-filter: blur(14px);
          padding: 24px 28px;
          transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
          position: relative;
          overflow: hidden;
          z-index: 1;
          width: 100%;
          max-width: 380px;
          min-height: 260px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          transform-style: preserve-3d;
          perspective: 800px;
        }
        .cyber-card::before {
          content: ''; position: absolute; top: 0; left: 30px; right: 30px;
          height: 1px; background: linear-gradient(90deg, transparent, rgba(0,212,255,0.08), transparent);
          opacity: 0.5;
        }
        .cyber-card::after {
          content: ''; position: absolute; bottom: -30px; right: -30px;
          width: 100px; height: 100px; border-radius: 50%;
          background: radial-gradient(circle, rgba(0,212,255,0.04), transparent 70%);
          pointer-events: none;
        }
        .cyber-card .glow-orb {
          position: absolute;
          top: -20px;
          right: -20px;
          width: 70px;
          height: 70px;
          border-radius: 50%;
          filter: blur(25px);
          opacity: 0.3;
          pointer-events: none;
          animation: cyberPulse 4s ease-in-out infinite;
        }
        .cyber-card:hover { 
          border-color: rgba(0,212,255,0.12); 
          transform: translateY(-4px) scale(1.02) rotateX(2deg) rotateY(-1deg); 
          box-shadow: 0 16px 48px rgba(0,0,0,0.5), 0 0 60px rgba(0,212,255,0.03);
        }
        .cyber-card .hover-border {
          position: absolute;
          inset: -1px;
          border-radius: 31px;
          padding: 1px;
          background: linear-gradient(135deg, rgba(0,212,255,0.2), transparent, rgba(167,139,250,0.2));
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          opacity: 0;
          transition: opacity 0.5s ease;
          pointer-events: none;
        }
        .cyber-card:hover .hover-border { opacity: 1; }
        
        .stat-card {
          background: rgba(10,14,24,0.6);
          border: 1px solid rgba(0,212,255,0.04);
          border-radius: 30px;
          padding: 18px 22px;
          backdrop-filter: blur(12px);
          display: flex;
          align-items: center;
          gap: 16px;
          transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
          position: relative;
          overflow: hidden;
          cursor: default;
          transform-style: preserve-3d;
          perspective: 600px;
        }
        .stat-card::after {
          content: ''; position: absolute; bottom: 0; left: 0; right: 0;
          height: 2px; background: linear-gradient(90deg, transparent, var(--stat-color, rgba(0,212,255,0.2)), transparent);
          opacity: 0; transition: opacity 0.4s;
        }
        .stat-card:hover::after { opacity: 1; }
        .stat-card:hover { 
          transform: translateY(-3px) scale(1.02) rotateX(2deg); 
          border-color: rgba(0,212,255,0.08); 
          box-shadow: 0 8px 30px rgba(0,0,0,0.3);
        }
        .stat-card .glow-ring {
          position: absolute; top: -50%; right: -50%; width: 100%; height: 100%;
          border-radius: 50%; background: radial-gradient(circle, var(--stat-color, rgba(0,212,255,0.03)), transparent 70%);
          pointer-events: none; transition: transform 0.6s ease;
        }
        .stat-card:hover .glow-ring { transform: scale(1.2); }
        
        .stat-icon {
          width: 44px; height: 44px; border-radius: 30px;
          display: flex; align-items: center; justify-content: center;
          font-size: 22px; border: 1px solid;
          flex-shrink: 0;
          background: rgba(0,212,255,0.03);
          transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
          position: relative;
          z-index: 1;
        }
        .stat-card:hover .stat-icon { transform: scale(1.1) rotate(-5deg); }
        
        .stat-value { font-size: 24px; font-weight: 700; color: #e8f0ff; letter-spacing: -0.02em; line-height: 1.2; position: relative; z-index: 1; }
        .stat-label { font-size: 10.5px; color: #5a6a80; text-transform: uppercase; letter-spacing: 0.06em; margin-top: 2px; font-weight: 600; position: relative; z-index: 1; }
        .stat-trend {
          font-size: 11px; font-weight: 600; display: flex; align-items: center; gap: 3px;
          margin-top: 6px; padding: 2px 8px; border-radius: 20px; width: fit-content;
          position: relative; z-index: 1;
        }
        .stat-trend.up { color: #00ff88; background: rgba(0,255,136,0.06); }
        .stat-trend.down { color: #ff3c78; background: rgba(255,60,120,0.06); }
        
        .search-wrap { position: relative; flex: 1; min-width: 200px; }
        .search-icon {
          position: absolute; left: 14px; top: 50%; transform: translateY(-50%);
          width: 16px; height: 16px; color: #5a6a80; pointer-events: none;
          z-index: 1;
        }
        .search-input {
          width: 100%; height: 40px; padding: 0 16px 0 42px;
          background: rgba(10,14,24,0.5); border: 1px solid rgba(0,212,255,0.05);
          border-radius: 30px; color: #e8f0ff; font-size: 13px; outline: none;
          transition: all 0.3s ease; font-family: inherit;
        }
        .search-input:focus { border-color: rgba(0,212,255,0.15); box-shadow: 0 0 0 3px rgba(0,212,255,0.03); }
        .search-input::placeholder { color: #3a4a60; }
        
        .add-btn {
          height: 40px; padding: 0 22px; border-radius: 30px;
          background: linear-gradient(135deg, #00d4ff, #0099cc);
          color: #fff; border: none; font-size: 13px; font-weight: 700;
          cursor: pointer; display: flex; align-items: center; gap: 8px;
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          font-family: inherit;
          box-shadow: 0 2px 16px rgba(0,212,255,0.15);
          position: relative;
          overflow: hidden;
        }
        .add-btn::before {
          content: ''; position: absolute; inset: -2px; border-radius: 32px;
          padding: 2px; background: linear-gradient(135deg, rgba(0,212,255,0.3), transparent, rgba(167,139,250,0.3));
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          opacity: 0; transition: opacity 0.4s;
        }
        .add-btn:hover { 
          box-shadow: 0 4px 28px rgba(0,212,255,0.3); 
          transform: translateY(-2px) scale(1.02); 
        }
        .add-btn:hover::before { opacity: 1; }
        
        .action-btn {
          height: 34px; padding: 0 14px; border-radius: 30px;
          font-size: 12px; font-weight: 600; border: 1px solid;
          cursor: pointer; font-family: inherit; transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          display: inline-flex; align-items: center; gap: 6px; background: transparent;
          position: relative;
          overflow: hidden;
        }
        .action-btn::before {
          content: ''; position: absolute; inset: -1px; border-radius: 31px;
          padding: 1px; background: linear-gradient(135deg, currentColor, transparent);
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          opacity: 0; transition: opacity 0.4s;
        }
        .action-btn:hover { transform: scale(1.05); }
        .action-btn:hover::before { opacity: 1; }
        .action-btn.view { color: #00d4ff; border-color: rgba(0,212,255,0.12); }
        .action-btn.view:hover { background: rgba(0,212,255,0.06); border-color: rgba(0,212,255,0.3); box-shadow: 0 0 30px rgba(0,212,255,0.05); }
        .action-btn.play { color: #e8f0ff; border-color: rgba(0,212,255,0.08); background: rgba(0,212,255,0.04); }
        .action-btn.play:hover { background: rgba(0,212,255,0.08); border-color: rgba(0,212,255,0.2); box-shadow: 0 0 30px rgba(0,212,255,0.05); }
        .action-btn.delete { color: #ff3c78; border-color: rgba(255,60,120,0.12); }
        .action-btn.delete:hover { background: rgba(255,60,120,0.06); border-color: rgba(255,60,120,0.3); box-shadow: 0 0 30px rgba(255,60,120,0.05); }
        
        .cards-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 20px;
          position: relative;
          z-index: 1;
        }
        
        .status-badge {
          padding: 4px 16px; border-radius: 30px;
          font-size: 10px; font-weight: 600; text-transform: uppercase;
          letter-spacing: 0.05em; border: 1px solid;
          display: inline-flex; align-items: center; gap: 6px;
          position: relative;
          overflow: hidden;
        }
        .status-badge::before {
          content: ''; position: absolute; inset: -1px; border-radius: 31px;
          padding: 1px; background: linear-gradient(135deg, currentColor, transparent);
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          opacity: 0.3;
        }
        
        .test-progress {
          width: 100%; height: 4px; background: rgba(255,255,255,0.05);
          border-radius: 30px; overflow: hidden;
          margin-top: 4px;
          position: relative;
        }
        .test-progress-fill {
          height: 100%; border-radius: 30px;
          transition: width 0.8s cubic-bezier(0.16,1,0.3,1);
          position: relative;
        }
        .test-progress-fill::after {
          content: ''; position: absolute; right: 0; top: -2px;
          width: 8px; height: 8px; border-radius: 50%;
          background: inherit; opacity: 0.6;
          filter: blur(2px);
        }
        
        .empty-state { text-align: center; padding: 48px 20px; }
        .empty-icon { font-size: 48px; margin-bottom: 12px; opacity: 0.5; animation: float 3s ease-in-out infinite; }
        .empty-title { font-size: 16px; font-weight: 600; color: #5a6a80; }
        .empty-desc { font-size: 12.5px; color: #3a4a60; margin-top: 4px; }
        
        .modal-overlay {
          position: fixed; inset: 0; z-index: 50;
          display: flex; align-items: center; justify-content: center;
          padding: 20px; background: rgba(0,0,0,0.85); backdrop-filter: blur(12px);
          animation: fadeIn 0.2s ease;
        }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        .modal-box {
          background: rgba(10,14,24,0.96); border: 1px solid rgba(255,60,120,0.06);
          border-radius: 30px; padding: 28px 32px; max-width: 420px; width: 100%;
          max-height: 90vh; overflow-y: auto; box-shadow: 0 0 80px rgba(0,0,0,0.5);
          position: relative; animation: modalEnter 0.3s cubic-bezier(0.34,1.56,0.64,1);
        }
        @keyframes modalEnter { from{opacity:0;transform:scale(0.95) translateY(10px)} to{opacity:1;transform:scale(1) translateY(0)} }
        .modal-box::before {
          content: ''; position: absolute; top: 0; left: 0; right: 0;
          height: 2px; background: linear-gradient(90deg, #ff3c78, #cc0050);
          border-radius: 30px 30px 0 0; opacity: 0.5;
        }
        .modal-title { font-size: 19px; font-weight: 700; color: #e8f0ff; margin-bottom: 4px; letter-spacing: -0.02em; }
        .modal-sub { font-size: 13px; color: #4a5a70; margin-bottom: 20px; line-height: 1.6; }
        .modal-actions {
          display: flex; gap: 10px; margin-top: 18px; padding-top: 16px;
          border-top: 1px solid rgba(255,255,255,0.02);
        }
        .btn {
          height: 38px; padding: 0 18px; border-radius: 30px;
          font-size: 12.5px; font-weight: 600; border: none; cursor: pointer;
          font-family: inherit; transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .btn:disabled { opacity: 0.4; cursor: not-allowed; transform: none !important; }
        .btn-danger {
          background: linear-gradient(135deg, #ff3c78, #cc0050);
          color: #fff;
          box-shadow: 0 2px 12px rgba(255,60,120,0.08);
        }
        .btn-danger:hover:not(:disabled) { box-shadow: 0 4px 20px rgba(255,60,120,0.15); transform: translateY(-2px); }
        .btn-secondary {
          background: rgba(255,255,255,0.02); color: #8892b0;
          border: 1px solid rgba(255,255,255,0.04);
        }
        .btn-secondary:hover:not(:disabled) { background: rgba(255,255,255,0.04); color: #c8d0e0; }
        
        .modal-icon {
          width: 56px; height: 56px; border-radius: 30px;
          background: rgba(255,60,120,0.08);
          border: 1px solid rgba(255,60,120,0.12);
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 12px;
          box-shadow: 0 0 30px rgba(255,60,120,0.05);
        }
        
        /* 3D Avatar */
        .avatar-3d {
          width: 42px; height: 42px; border-radius: 14px;
          display: flex; align-items: center; justify-content: center;
          font-weight: 700; font-size: 14px;
          flex-shrink: 0;
          background: linear-gradient(135deg, rgba(0,212,255,0.1), rgba(167,139,250,0.1));
          border: 1px solid rgba(0,212,255,0.08);
          color: #00d4ff;
          transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
          transform-style: preserve-3d;
          perspective: 400px;
        }
        .cyber-card:hover .avatar-3d { 
          transform: rotateY(-10deg) scale(1.1); 
          border-color: rgba(0,212,255,0.2);
          box-shadow: 0 0 30px rgba(0,212,255,0.05);
        }
        
        @media (max-width: 768px) {
          .modal-box { padding: 18px 20px; margin: 10px; }
          .stat-card { padding: 12px 14px; gap: 10px; }
          .stat-value { font-size: 18px; }
          .cyber-card { padding: 18px 20px; min-height: 220px; max-width: 100%; }
          .cards-grid { grid-template-columns: 1fr; gap: 14px; }
        }
        @media (min-width: 769px) and (max-width: 1024px) {
          .cards-grid { grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); }
          .cyber-card { max-width: 100%; }
        }
      `}</style>

      {/* ── Scan Line ── */}
      <div className="scan-line" />

      {/* ── Particles Background ── */}
      <div className="particle-container">
        <div className="particle" />
        <div className="particle" />
        <div className="particle" />
        <div className="particle" />
        <div className="particle" />
      </div>

      {/* ── HEADER ── */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 anim" style={{ position: 'relative', zIndex: 1 }}>
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <span className="text-cyan-400 font-mono text-xl animate-pulse">&gt;</span>
            Testlar
            <span className="text-cyan-400 font-mono text-lg animate-pulse">_</span>
          </h1>
          <p className="text-sm text-gray-400">
            {isStudent ? 'O\'z guruhingizdagi testlar' : 'Barcha testlar ro\'yxati va boshqaruvi'}
          </p>
        </div>
        {canCreate && (
          <button className="add-btn" onClick={() => router.push('/dashboard/tests/create')}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Test yaratish
          </button>
        )}
      </div>

      {/* ── STATS CARDS ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 anim" style={{ animationDelay: '0.05s', position: 'relative', zIndex: 1 }}>
        {[
          { label: 'Jami testlar', value: tests.length, icon: '📝', color: '#00d4ff', trend: '+12%', trendUp: true },
          { label: 'Savollar', value: totalQuestions, icon: '❓', color: '#a78bfa', trend: '+8%', trendUp: true },
          { label: 'Urinishlar', value: totalAttempts, icon: '🎯', color: '#00ff88', trend: '+15%', trendUp: true },
          { label: 'Faol', value: activeTests, icon: '⚡', color: '#ffb84d', trend: '+5%', trendUp: true },
        ].map((s, i) => (
          <div
            key={i}
            className="stat-card anim"
            style={{ 
              animationDelay: `${0.05 + i * 0.05}s`, 
              '--stat-color': s.color 
            } as any}
          >
            <div className="glow-ring" />
            <div className="stat-icon" style={{ borderColor: `${s.color}33`, color: s.color }}>
              {s.icon}
            </div>
            <div>
              <div className="stat-value">
                <AnimatedCounter value={s.value} duration={1200 + i * 200} />
              </div>
              <div className="stat-label">{s.label}</div>
              <div className={`stat-trend ${s.trendUp ? 'up' : 'down'}`}>
                {s.trendUp ? '↑' : '↓'} {s.trend}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── SEARCH ── */}
      <div className="flex flex-wrap items-center gap-3 mb-5 anim" style={{ animationDelay: '0.1s', position: 'relative', zIndex: 1 }}>
        <div className="search-wrap">
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            className="search-input"
            placeholder="Test nomi bo'yicha qidirish..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {error && (
          <span className="text-sm text-red-400">{error}</span>
        )}
        <span className="text-sm text-gray-500 ml-auto">
          Jami: <span className="text-cyan-400 font-medium">{tests.length}</span> ta
        </span>
      </div>

      {/* ── TESTS GRID ── */}
      <div className="cards-grid">
        {tests.length === 0 ? (
          <div className="col-span-full empty-state">
            <div className="empty-icon float">📭</div>
            <div className="empty-title">Testlar yo'q</div>
            <div className="empty-desc">
              {search ? `"${search}" bo'yicha natija yo'q` : 'Yangi test yaratish uchun tugmani bosing'}
            </div>
          </div>
        ) : (
          tests.map((test, i) => {
            const date = new Date(test.scheduledAt);
            const status = getStatus(date);
            const qCount = test._count?.questions || 0;
            const aCount = test._count?.attempts || 0;
            const progress = qCount > 0 ? Math.min(Math.round((aCount / 10) * 100), 100) : 0;
            const progressColor = progress > 70 ? '#00ff88' : progress > 40 ? '#ffb84d' : '#ff3c78';
            const isHovered = hoveredCard === test.id;
            const initials = test.title?.split(' ').map(w => w[0]).join('').slice(0, 2) || 'T';

            return (
              <div
                key={test.id}
                className={`cyber-card anim ${i % 2 === 0 ? 'card-float' : ''}`}
                style={{ animationDelay: `${i * 40}ms` }}
                onMouseEnter={() => setHoveredCard(test.id)}
                onMouseLeave={() => setHoveredCard(null)}
              >
                <div className="hover-border" />
                <div className="glow-orb" style={{ background: status.color, animationDelay: `${i * 0.5}s` }} />

                {/* Header */}
                <div className="flex items-start justify-between mb-3 relative z-10">
                  <div className="flex items-center gap-3">
                    <div className="avatar-3d" style={{
                      transform: isHovered ? 'rotateY(-10deg) scale(1.1)' : 'scale(1)',
                      borderColor: isHovered ? `${status.color}40` : 'rgba(0,212,255,0.08)',
                      boxShadow: isHovered ? `0 0 30px ${status.color}10` : 'none',
                    }}>
                      {initials}
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-white line-clamp-1">
                        {test.title || 'Noma\'lum test'}
                      </h3>
                      {test.description && (
                        <p className="text-xs text-gray-400 line-clamp-1">{test.description}</p>
                      )}
                    </div>
                  </div>
                  <span
                    className="status-badge flex-shrink-0"
                    style={{
                      background: status.bg,
                      borderColor: `${status.color}30`,
                      color: status.color,
                    }}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                    {status.label}
                  </span>
                </div>

                {/* Meta */}
                <div className="flex flex-wrap gap-3 text-xs text-gray-500 relative z-10">
                  <span className="flex items-center gap-1">
                    <CalendarIcon className="w-3.5 h-3.5" />
                    {formatDate(date)}
                  </span>
                  <span className="flex items-center gap-1">
                    <ClockIcon className="w-3.5 h-3.5" />
                    {formatTime(date)}
                  </span>
                  {test.course && (
                    <span className="flex items-center gap-1 text-cyan-400/70">
                      <AcademicCapIcon className="w-3.5 h-3.5" />
                      {test.course.name}
                    </span>
                  )}
                  {test.group && (
                    <span className="flex items-center gap-1 text-purple-400/70">
                      <UserGroupIcon className="w-3.5 h-3.5" />
                      {test.group.name}
                    </span>
                  )}
                </div>

                {/* Stats */}
                <div className="flex items-center gap-4 text-xs text-gray-500 relative z-10">
                  <span className="flex items-center gap-1.5">
                    <DocumentTextIcon className="w-4 h-4 text-cyan-400" />
                    <span className="font-mono font-medium text-cyan-300">{qCount}</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <UserGroupIcon className="w-4 h-4 text-purple-400" />
                    <span className="font-mono font-medium text-purple-300">{aCount}</span>
                  </span>
                </div>

                {/* Progress */}
                {qCount > 0 && (
                  <div className="relative z-10">
                    <div className="flex items-center justify-between text-[10px] text-gray-500 mb-1">
                      <span>Yakunlangan</span>
                      <span className="text-cyan-400/60 font-mono">{progress}%</span>
                    </div>
                    <div className="test-progress">
                      <div
                        className="test-progress-fill"
                        style={{
                          width: `${progress}%`,
                          background: progressColor,
                          boxShadow: `0 0 10px ${progressColor}44`,
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2 pt-3 border-t border-gray-800/40 mt-auto relative z-10">
                  <button
                    onClick={() => router.push(`/dashboard/tests/${test.id}`)}
                    className="action-btn view flex-1 justify-center"
                  >
                    <EyeIcon className="w-4 h-4" />
                    Ko'rish
                  </button>
                  <button
                    onClick={() => router.push(`/dashboard/tests/${test.id}/attempt`)}
                    className="action-btn play flex-1 justify-center"
                  >
                    <PlayIcon className="w-4 h-4" />
                    Boshlash
                  </button>
                  {canDelete && (
                    <button
                      onClick={() => setDeleteId(test.id)}
                      className="action-btn delete w-10 justify-center"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Hover glow effect */}
                {isHovered && (
                  <div
                    className="absolute -inset-px rounded-[30px] pointer-events-none opacity-40 transition-opacity duration-300"
                    style={{
                      background: `linear-gradient(135deg, ${status.color}08, transparent, ${status.color}08)`,
                    }}
                  />
                )}
              </div>
            );
          })
        )}
      </div>

      {/* ── DELETE MODAL ── */}
      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="text-center">
              <div className="modal-icon">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ff3c78" strokeWidth="2.5">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
              </div>
              <div className="modal-title" style={{ color: '#ff3c78' }}>Testni o'chirish</div>
              <div className="modal-sub">
                Rostdan ham bu testni o'chirmoqchimisiz?
                <br />
                <span className="text-xs text-gray-500">Bu amalni qaytarib bo'lmaydi</span>
              </div>
              <div className="modal-actions">
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setDeleteId(null)}>
                  Bekor qilish
                </button>
                <button className="btn btn-danger" style={{ flex: 1 }} onClick={() => handleDelete(deleteId)} disabled={deleting}>
                  {deleting ? (
                    <span className="flex items-center gap-2">
                      <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      O'chirilmoqda...
                    </span>
                  ) : (
                    "🗑 O'chirish"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── FOOTER ── */}
      <div
        className="mt-6 pt-4 border-t border-gray-800/30 flex justify-between text-[10px] text-gray-500 font-mono"
        style={{ position: 'relative', zIndex: 1 }}
      >
        <span className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse" />
          TESTS: {tests.length} active
        </span>
        <span>
          MEM: 42% • CPU: 18% • NET: 0.8 Gb/s
        </span>
      </div>
    </div>
  );
}