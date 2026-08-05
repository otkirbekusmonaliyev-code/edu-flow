'use client';

import { useEffect, useState, useRef } from 'react';
import { api } from '@/lib/api';

interface User {
  id: string;
  phone: string;
  email?: string;
  firstName: string;
  lastName: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

interface CreateForm {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  password: string;
  role: string;
}

const EMPTY_FORM: CreateForm = {
  firstName: '', lastName: '', phone: '+998',
  email: '', password: '', role: 'TEACHER',
};

const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: 'Super Admin', ADMIN: 'Admin',
  TEACHER: "O'qituvchi", ACCOUNTANT: 'Buxgalter', STUDENT: 'Talaba',
};

const ROLE_COLORS: Record<string, string> = {
  SUPER_ADMIN: '#ff3c78', ADMIN: '#ffb84d',
  TEACHER: '#00d4ff', ACCOUNTANT: '#a78bfa', STUDENT: '#00ff88',
};

// ── 3D Tilt Hook ──
function useTilt(enable: boolean = true) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enable || !ref.current) return;

    const el = ref.current;
    const handleMouseMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      el.style.transform = `perspective(800px) rotateX(${y * -12}deg) rotateY(${x * 12}deg) scale(1.02)`;
      el.style.transition = 'transform 0.1s ease';
    };
    const handleMouseLeave = () => {
      el.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale(1)';
      el.style.transition = 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
    };

    el.addEventListener('mousemove', handleMouseMove);
    el.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      el.removeEventListener('mousemove', handleMouseMove);
      el.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [enable]);

  return ref;
}

// ── Animated Counter ──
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

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState<CreateForm>(EMPTY_FORM);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  const tiltRef = useTilt(true);

  const load = () => {
    setLoading(true);
    api.get('/users')
      .then(res => setUsers(Array.isArray(res.data) ? res.data : []))
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = users.filter(u =>
    `${u.firstName} ${u.lastName} ${u.phone} ${u.role}`
      .toLowerCase().includes(search.toLowerCase())
  );

  const validate = (): string => {
    if (!form.firstName.trim()) return 'Ism kiritilmagan';
    if (!form.lastName.trim()) return 'Familiya kiritilmagan';
    if (form.phone.replace(/\D/g, '').length < 12) return "Telefon raqam to'liq emas";
    if (form.password.length < 6) return "Parol kamida 6 ta belgidan iborat bo'lishi kerak";
    if (form.password.length > 15) return "Parol 15 ta belgidan oshmasligi kerak";
    return '';
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setCreating(true);
    setError('');
    setSuccess('');
    try {
      const payload: any = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
        password: form.password,
        role: form.role,
      };
      if (form.email.trim()) payload.email = form.email.trim();
      const res = await api.post('/users', payload);
      setUsers(prev => [res.data, ...prev]);
      setSuccess('✅ Foydalanuvchi muvaffaqiyatli yaratildi!');
      setForm(EMPTY_FORM);
      setTimeout(() => {
        setShowCreate(false);
        setSuccess('');
      }, 800);
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(', ') : (msg ?? 'Xatolik yuz berdi'));
    } finally { setCreating(false); }
  };

  const handleToggle = async (user: User) => {
    try {
      const res = await api.patch(`/users/${user.id}`, { isActive: !user.isActive });
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, isActive: res.data?.isActive ?? !u.isActive } : u));
    } catch {}
  };

  const handlePhoneChange = (val: string) => {
    let digits = val.replace(/[^\d+]/g, '');
    if (!digits.startsWith('+998')) digits = '+998' + digits.replace(/^\+998/, '');
    if (digits.length <= 13) setForm(f => ({ ...f, phone: digits }));
  };

  const closeModal = () => {
    setShowCreate(false);
    setForm(EMPTY_FORM);
    setError('');
    setSuccess('');
    setShowPass(false);
  };

  const activeCount = users.filter(u => u.isActive).length;
  const teacherCount = users.filter(u => u.role === 'TEACHER').length;
  const adminCount = users.filter(u => u.role === 'ADMIN' || u.role === 'SUPER_ADMIN').length;
  const accountantCount = users.filter(u => u.role === 'ACCOUNTANT').length;

  return (
    <div className="min-h-screen bg-[#060b14] p-6 overflow-x-hidden">
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes glowPulse { 0%,100%{box-shadow:0 0 8px rgba(0,212,255,0.06)} 50%{box-shadow:0 0 25px rgba(0,212,255,0.12)} }
        @keyframes particleFloat { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(20px,-20px) scale(1.2)} }
        @keyframes scanLine { 0%{top:-2px} 100%{top:100%} }
        @keyframes rowIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        
        .anim { animation: fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) both; }
        .row-anim { animation: rowIn 0.4s ease both; }
        
        .particle-container {
          position: fixed; inset: 0; pointer-events: none; z-index: 0;
          overflow: hidden;
        }
        .particle {
          position: absolute; border-radius: 50%;
          background: radial-gradient(circle, rgba(0,212,255,0.08), transparent 70%);
          animation: particleFloat 8s ease-in-out infinite;
        }
        .particle:nth-child(1) { width: 60px; height: 60px; top: 10%; left: 5%; animation-delay: 0s; }
        .particle:nth-child(2) { width: 80px; height: 80px; top: 60%; right: 8%; animation-delay: 2s; background: radial-gradient(circle, rgba(0,255,136,0.06), transparent 70%); }
        .particle:nth-child(3) { width: 40px; height: 40px; bottom: 20%; left: 15%; animation-delay: 4s; background: radial-gradient(circle, rgba(167,139,250,0.05), transparent 70%); }
        .particle:nth-child(4) { width: 100px; height: 100px; top: 30%; right: 20%; animation-delay: 1s; background: radial-gradient(circle, rgba(255,60,120,0.04), transparent 70%); }
        
        .scan-line {
          position: fixed; left: 0; right: 0; height: 1px;
          background: linear-gradient(90deg, transparent, rgba(0,212,255,0.05), transparent);
          pointer-events: none; z-index: 1;
          animation: scanLine 6s linear infinite;
        }
        
        .cyber-card {
          background: rgba(10,14,24,0.7);
          border: 1px solid rgba(0,212,255,0.05);
          border-radius: 18px;
          backdrop-filter: blur(14px);
          padding: 20px 24px;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
          z-index: 1;
        }
        .cyber-card::before {
          content: ''; position: absolute; top: 0; left: 30px; right: 30px;
          height: 1px; background: linear-gradient(90deg, transparent, rgba(0,212,255,0.08), transparent);
        }
        .cyber-card:hover { border-color: rgba(0,212,255,0.12); transform: translateY(-2px); box-shadow: 0 8px 30px rgba(0,0,0,0.3); }
        
        .stat-card {
          background: rgba(10,14,24,0.6);
          border: 1px solid rgba(0,212,255,0.04);
          border-radius: 16px;
          padding: 16px 20px;
          backdrop-filter: blur(12px);
          display: flex;
          align-items: center;
          gap: 14px;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
          transform-style: preserve-3d;
          perspective: 600px;
        }
        .stat-card:hover {
          transform: translateY(-3px) scale(1.02);
          border-color: rgba(0,212,255,0.1);
          box-shadow: 0 8px 30px rgba(0,0,0,0.3);
        }
        .stat-icon {
          width: 42px; height: 42px; border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
          font-size: 20px;
          border: 1px solid; flex-shrink: 0;
          background: rgba(0,212,255,0.02);
          transition: transform 0.3s ease;
        }
        .stat-card:hover .stat-icon { transform: scale(1.1) rotate(-5deg); }
        .stat-value { font-size: 22px; font-weight: 700; color: #e8f0ff; letter-spacing: -0.02em; line-height: 1.2; }
        .stat-label { font-size: 10px; color: #4a5a70; text-transform: uppercase; letter-spacing: 0.06em; margin-top: 2px; font-weight: 600; }
        
        .search-input {
          width: 260px; height: 40px; padding: 0 16px 0 42px;
          background: rgba(10,14,24,0.5); border: 1px solid rgba(0,212,255,0.05);
          border-radius: 18px; color: #e8f0ff; font-size: 13px; outline: none;
          transition: all 0.2s; font-family: inherit;
        }
        .search-input:focus { border-color: rgba(0,212,255,0.15); box-shadow: 0 0 0 3px rgba(0,212,255,0.03); width: 300px; }
        .search-input::placeholder { color: #3a4a60; }
        
        .add-btn {
          height: 40px; padding: 0 22px; border-radius: 18px;
          background: linear-gradient(135deg, #00d4ff, #0099cc);
          color: #060b14; border: none; font-size: 13px; font-weight: 700;
          cursor: pointer; display: flex; align-items: center; gap: 8px;
          transition: all 0.25s; font-family: inherit;
          box-shadow: 0 2px 16px rgba(0,212,255,0.12);
        }
        .add-btn:hover { box-shadow: 0 4px 28px rgba(0,212,255,0.25); transform: translateY(-2px); }
        
        .table-wrap {
          overflow-x: auto; border-radius: 16px;
          border: 1px solid rgba(0,212,255,0.04);
          background: rgba(10,14,24,0.35); backdrop-filter: blur(12px);
        }
        .table { width: 100%; border-collapse: collapse; min-width: 700px; }
        .table th {
          padding: 12px 16px; text-align: left;
          font-size: 10px; font-weight: 700; color: #4a5a70;
          text-transform: uppercase; letter-spacing: 0.06em;
          border-bottom: 1px solid rgba(255,255,255,0.02);
          background: rgba(10,14,24,0.2);
        }
        .table td {
          padding: 10px 16px; font-size: 13px; color: #8892b0;
          border-bottom: 1px solid rgba(255,255,255,0.015);
          vertical-align: middle;
        }
        .table tr:last-child td { border-bottom: none; }
        .table tr:hover td { background: rgba(0,212,255,0.01); }
        
        .user-row-3d {
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          transform-style: preserve-3d;
          perspective: 600px;
        }
        .user-row-3d:hover {
          transform: translateY(-2px) scale(1.01);
          background: rgba(0,212,255,0.02);
        }
        
        .avatar {
          border-radius: 12px; display: flex; align-items: center; justify-content: center;
          font-weight: 700; color: #fff; flex-shrink: 0;
          background: linear-gradient(135deg, #00d4ff, #a78bfa);
          font-size: 11px;
          transition: transform 0.3s ease;
        }
        .user-row-3d:hover .avatar { transform: scale(1.1) rotate(-5deg); }
        .avatar-md { width: 34px; height: 34px; font-size: 11px; }
        
        .role-badge {
          padding: 4px 12px; border-radius: 20px; font-size: 10.5px; font-weight: 600;
          letter-spacing: 0.04em; border: 1px solid;
          backdrop-filter: blur(4px);
        }
        
        .phone-wrap {
          display: flex; align-items: center; height: 42px;
          background: rgba(10,14,24,0.5); border: 1px solid rgba(0,212,255,0.05);
          border-radius: 14px; overflow: hidden; transition: all 0.2s;
        }
        .phone-wrap:focus-within { border-color: rgba(0,212,255,0.15); box-shadow: 0 0 0 3px rgba(0,212,255,0.02); }
        .phone-prefix {
          padding: 0 14px; height: 100%; display: flex; align-items: center;
          font-size: 13px; font-weight: 600; color: #00d4ff;
          background: rgba(0,212,255,0.04); border-right: 1px solid rgba(0,212,255,0.04);
          flex-shrink: 0; user-select: none;
        }
        .phone-input {
          flex: 1; height: 100%; padding: 0 14px; background: transparent;
          border: none; outline: none; color: #e8f0ff; font-size: 13.5px;
          font-family: inherit; letter-spacing: 0.03em;
        }
        .phone-input::placeholder { color: #3a4a60; }
        
        .pass-wrap { position: relative; }
        .pass-toggle {
          position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
          background: none; border: none; cursor: pointer; color: #5a6a80;
          display: flex; align-items: center; transition: color 0.2s;
        }
        .pass-toggle:hover { color: #00d4ff; }
        
        .modal-overlay {
          position: fixed; inset: 0; z-index: 50;
          display: flex; align-items: center; justify-content: center;
          padding: 20px; background: rgba(0,0,0,0.85); backdrop-filter: blur(10px);
          animation: fadeIn 0.2s ease;
        }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        .modal-box {
          background: rgba(10,14,24,0.96); border: 1px solid rgba(0,212,255,0.06);
          border-radius: 22px; padding: 28px 32px; max-width: 480px; width: 100%;
          max-height: 90vh; overflow-y: auto; box-shadow: 0 0 80px rgba(0,0,0,0.5);
          position: relative; animation: modalEnter 0.3s cubic-bezier(0.34,1.56,0.64,1);
        }
        @keyframes modalEnter { from{opacity:0;transform:scale(0.95) translateY(10px)} to{opacity:1;transform:scale(1) translateY(0)} }
        .modal-box::before {
          content: ''; position: absolute; top: 0; left: 0; right: 0;
          height: 2px; background: linear-gradient(90deg, #00d4ff, #a78bfa, #ff3c78);
          border-radius: 22px 22px 0 0; opacity: 0.5;
        }
        .modal-title { font-size: 19px; font-weight: 700; color: #e8f0ff; margin-bottom: 4px; letter-spacing: -0.02em; }
        .modal-sub { font-size: 13px; color: #4a5a70; margin-bottom: 20px; line-height: 1.6; }
        .form-group { margin-bottom: 16px; }
        .form-label {
          display: block; font-size: 11.5px; font-weight: 600; color: #4a5a70;
          margin-bottom: 4px; letter-spacing: 0.03em;
        }
        .form-input {
          width: 100%; height: 40px; padding: 0 14px;
          background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.04);
          border-radius: 12px; color: #c8d0e0; font-size: 13px;
          outline: none; transition: all 0.2s; font-family: inherit;
        }
        .form-input:focus { border-color: rgba(0,212,255,0.08); box-shadow: 0 0 0 3px rgba(0,212,255,0.02); }
        .form-input::placeholder { color: #3a4a60; }
        .form-select {
          width: 100%; height: 40px; padding: 0 14px;
          background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.04);
          border-radius: 12px; color: #c8d0e0; font-size: 13px;
          outline: none; transition: all 0.2s; font-family: inherit;
          appearance: none; cursor: pointer;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%235a6a80' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
          background-repeat: no-repeat; background-position: right 12px center;
        }
        .form-select:focus { border-color: rgba(0,212,255,0.08); }
        .form-select option { background: #0a0e18; color: #c8d0e0; }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        
        .error-text {
          padding: 10px 14px; border-radius: 12px;
          background: rgba(255,60,120,0.04); border: 1px solid rgba(255,60,120,0.08);
          color: #ff3c78; font-size: 12.5px;
          display: flex; align-items: center; gap: 6px; margin-bottom: 14px;
        }
        .success-text {
          padding: 10px 14px; border-radius: 12px;
          background: rgba(0,255,136,0.04); border: 1px solid rgba(0,255,136,0.08);
          color: #00ff88; font-size: 12.5px;
          display: flex; align-items: center; gap: 6px; margin-bottom: 14px;
        }
        .modal-actions {
          display: flex; gap: 10px; margin-top: 18px; padding-top: 16px;
          border-top: 1px solid rgba(255,255,255,0.02);
        }
        .btn {
          height: 38px; padding: 0 18px; border-radius: 12px;
          font-size: 12.5px; font-weight: 600; border: none; cursor: pointer;
          font-family: inherit; transition: all 0.2s;
        }
        .btn:disabled { opacity: 0.4; cursor: not-allowed; transform: none !important; }
        .btn-primary {
          background: linear-gradient(135deg, #00d4ff, #0099cc);
          color: #060b14; box-shadow: 0 2px 12px rgba(0,212,255,0.08);
        }
        .btn-primary:hover:not(:disabled) { box-shadow: 0 4px 20px rgba(0,212,255,0.15); transform: translateY(-2px); }
        .btn-danger {
          background: linear-gradient(135deg, #ff3c78, #cc0050);
          color: #fff;
        }
        .btn-danger:hover:not(:disabled) { box-shadow: 0 4px 20px rgba(255,60,120,0.15); transform: translateY(-2px); }
        .btn-secondary {
          background: rgba(255,255,255,0.02); color: #8892b0;
          border: 1px solid rgba(255,255,255,0.04);
        }
        .btn-secondary:hover:not(:disabled) { background: rgba(255,255,255,0.04); color: #c8d0e0; }
        
        .empty-state { text-align: center; padding: 36px 20px; }
        .empty-icon { font-size: 40px; margin-bottom: 8px; opacity: 0.5; }
        .empty-title { font-size: 15px; font-weight: 600; color: #5a6a80; }
        .empty-desc { font-size: 12.5px; color: #3a4a60; }
        
        .glow-ring {
          position: absolute; top: -50%; right: -50%; width: 100%; height: 100%;
          border-radius: 50%; background: radial-gradient(circle, var(--ring-color, rgba(0,212,255,0.03)), transparent 70%);
          pointer-events: none; transition: transform 0.6s ease;
        }
        .stat-card:hover .glow-ring { transform: scale(1.2); }
        
        @media (max-width: 768px) {
          .form-row { grid-template-columns: 1fr; }
          .modal-box { padding: 18px 20px; margin: 10px; }
          .stat-card { padding: 12px 14px; gap: 10px; }
          .stat-value { font-size: 18px; }
          .search-input { width: 100%; }
        }
      `}</style>

      {/* ── Particles Background ── */}
      <div className="particle-container">
        <div className="particle" />
        <div className="particle" />
        <div className="particle" />
        <div className="particle" />
      </div>

      {/* ── Scan Line ── */}
      <div className="scan-line" />

      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 anim" style={{ position: 'relative', zIndex: 1 }}>
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <span className="text-cyan-400 font-mono text-xl animate-pulse">&gt;</span>
            Foydalanuvchilar
            <span className="text-cyan-400 font-mono text-lg animate-pulse">_</span>
          </h1>
          <p className="text-sm text-gray-400">Tizim foydalanuvchilari va ruxsatlar boshqaruvi</p>
        </div>
        <button className="add-btn" onClick={() => setShowCreate(true)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Foydalanuvchi qo'shish
        </button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 anim" style={{ animationDelay: '0.05s', position: 'relative', zIndex: 1 }}>
        {[
          { label: 'Jami', value: users.length, icon: '👥', color: '#00d4ff' },
          { label: 'Faol', value: activeCount, icon: '✅', color: '#00ff88' },
          { label: "O'qituvchilar", value: teacherCount, icon: '👩‍🏫', color: '#ffb84d' },
          { label: 'Adminlar', value: adminCount, icon: '⚙️', color: '#ff3c78' },
        ].map((s, i) => (
          <div key={i} className="stat-card anim" style={{ animationDelay: `${0.05 + i * 0.05}s`, '--ring-color': `${s.color}10` } as any}>
            <div className="glow-ring" />
            <div className="stat-icon" style={{ borderColor: `${s.color}33`, color: s.color }}>
              {s.icon}
            </div>
            <div>
              <div className="stat-value"><AnimatedCounter value={s.value} duration={1200 + i * 200} /></div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* TOOLBAR */}
      <div className="flex flex-wrap items-center gap-3 mb-5 anim" style={{ animationDelay: '0.1s', position: 'relative', zIndex: 1 }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a6a80" strokeWidth="2" strokeLinecap="round"
            style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Ism, telefon yoki rol..."
            className="search-input"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: '100%' }}
          />
        </div>
        <span className="text-sm text-gray-500 ml-auto">{filtered.length} ta foydalanuvchi</span>
      </div>

      {/* TABLE */}
      <div className="table-wrap anim" style={{ animationDelay: '0.15s', position: 'relative', zIndex: 1 }}>
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-2 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin shadow-[0_0_20px_rgba(0,245,255,0.05)]" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon float">📭</div>
            <div className="empty-title">Foydalanuvchilar topilmadi</div>
            <div className="empty-desc">Yangi foydalanuvchi qo'shish uchun tugmani bosing</div>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Foydalanuvchi</th>
                <th>Telefon</th>
                <th>Rol</th>
                <th>Holat</th>
                <th>Ro'yxatdan o'tgan</th>
                <th style={{ textAlign: 'right' }}>Amal</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u, i) => (
                <tr
                  key={u.id}
                  className="row-anim user-row-3d"
                  style={{ animationDelay: `${i * 25}ms` }}
                  onMouseEnter={() => setHoveredCard(u.id)}
                  onMouseLeave={() => setHoveredCard(null)}
                >
                  <td>
                    <div className="flex items-center gap-3">
                      <div
                        className="avatar avatar-md"
                        style={{
                          transform: hoveredCard === u.id ? 'scale(1.1) rotate(-5deg)' : 'scale(1)',
                          transition: 'transform 0.3s ease',
                        }}
                      >
                        {u.firstName?.[0]}{u.lastName?.[0]}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-white">{u.firstName} {u.lastName}</div>
                        {u.email && !u.email.includes('@eduflow.local') && (
                          <div className="text-xs text-gray-500 mt-0.5">{u.email}</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="text-gray-400 font-mono text-sm">{u.phone}</td>
                  <td>
                    <span className="role-badge" style={{
                      background: `${ROLE_COLORS[u.role]}10`,
                      borderColor: `${ROLE_COLORS[u.role]}30`,
                      color: ROLE_COLORS[u.role] ?? '#8892b0',
                    }}>
                      {ROLE_LABELS[u.role] ?? u.role}
                    </span>
                  </td>
                  <td>
                    <span className={`badge-cyber ${u.isActive ? 'badge-success' : 'badge-danger'}`}>
                      <span className="badge-dot" />{u.isActive ? 'Faol' : 'Nofaol'}
                    </span>
                  </td>
                  <td className="text-xs text-gray-500 font-mono">
                    {new Date(u.createdAt).toLocaleDateString('uz-UZ')}
                  </td>
                  <td>
                    <button
                      className={`btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-primary'}`}
                      onClick={() => handleToggle(u)}
                      style={{ height: 32, padding: '0 14px', fontSize: 11 }}
                    >
                      {u.isActive ? 'Bloklash' : 'Faollashtirish'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* CREATE MODAL */}
      {showCreate && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && closeModal()}>
          <div className="modal-box">
            <div className="modal-title">Yangi foydalanuvchi qo'shish</div>
            <div className="modal-sub">
              O'qituvchi, buxgalter va admin rollar faqat shu yerda yaratiladi. Talabalar Students bo'limida qo'shiladi.
            </div>
            <form onSubmit={handleCreate}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Ism <span className="text-red-400">*</span></label>
                  <input
                    className="form-input"
                    placeholder="Sardor"
                    value={form.firstName}
                    onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Familiya <span className="text-red-400">*</span></label>
                  <input
                    className="form-input"
                    placeholder="Toshmatov"
                    value={form.lastName}
                    onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))}
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Telefon raqam <span className="text-red-400">*</span></label>
                <div className="phone-wrap">
                  <div className="phone-prefix">+998</div>
                  <input
                    className="phone-input"
                    type="tel"
                    inputMode="numeric"
                    placeholder="90 123 45 67"
                    value={form.phone.replace('+998', '')}
                    onChange={e => handlePhoneChange('+998' + e.target.value.replace(/\D/g, ''))}
                    maxLength={9}
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Email (ixtiyoriy)</label>
                <input
                  className="form-input"
                  type="email"
                  placeholder="sardor@example.com"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Parol <span className="text-red-400">*</span>
                  <span className="text-gray-500 text-xs font-normal ml-1">(6–15 belgi)</span>
                </label>
                <div className="pass-wrap">
                  <input
                    className="form-input"
                    type={showPass ? 'text' : 'password'}
                    placeholder="Kamida 6 ta belgi"
                    value={form.password}
                    maxLength={15}
                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  />
                  <button type="button" className="pass-toggle" onClick={() => setShowPass(p => !p)}>
                    {showPass ? (
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
                {form.password.length > 0 && (
                  <div className="flex gap-1 mt-2">
                    {[...Array(3)].map((_, i) => {
                      const level = form.password.length < 6 ? 0 : form.password.length <= 8 ? 1 : form.password.length <= 11 ? 2 : 3;
                      return (
                        <div
                          key={i}
                          className="flex-1 h-1 rounded-full transition-all duration-300"
                          style={{
                            background: i < level
                              ? level === 1 ? '#ff3c78' : level === 2 ? '#ffb84d' : '#00ff88'
                              : 'rgba(255,255,255,0.04)',
                          }}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
              <div className="form-group">
                <label className="form-label">Rol <span className="text-red-400">*</span></label>
                <select
                  className="form-select"
                  value={form.role}
                  onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
                >
                  <option value="TEACHER">O'qituvchi</option>
                  <option value="ADMIN">Admin</option>
                  <option value="ACCOUNTANT">Buxgalter</option>
                  <option value="STUDENT">Talaba</option>
                </select>
              </div>
              {error && <div className="error-text">⚠️ {error}</div>}
              {success && <div className="success-text">✅ {success}</div>}
              <div className="modal-actions" style={{ marginTop: 20 }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={closeModal}>Bekor qilish</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={creating}>
                  {creating ? '⏳ Yaratilmoqda...' : '✅ Foydalanuvchi yaratish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}