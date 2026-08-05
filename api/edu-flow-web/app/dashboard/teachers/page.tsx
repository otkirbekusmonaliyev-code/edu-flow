// edu-flow-web/app/dashboard/teachers/page.tsx
'use client';

import { useEffect, useState, useRef } from 'react';
import { api } from '@/lib/api';

interface Teacher {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  monthlySalary: number;
  isActive: boolean;
  specialization?: string;
  course?: { id: string; name: string };
  group?: { id: string; name: string };
  createdAt: string;
}

const PHONE_DIGITS = 9;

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

// ── Salary Progress Bar ──
function SalaryProgress({ salary, maxSalary = 20000000 }: { salary: number; maxSalary?: number }) {
  const pct = Math.min((salary / maxSalary) * 100, 100);
  const color = pct > 70 ? '#00ff88' : pct > 40 ? '#ffb84d' : '#ff3c78';
  return (
    <div className="salary-progress">
      <div className="salary-progress-fill" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

export default function TeachersPage() {
  const [rows, setRows] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Modal states
  const [modal, setModal] = useState<'create' | 'edit' | 'delete' | null>(null);
  const [target, setTarget] = useState<Teacher | null>(null);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    phoneDigits: '',
    password: '',
    monthlySalary: '',
    specialization: '',
  });
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');
  const [success, setSuccess] = useState('');

  // ✅ MUHIM: showPass state'i qo'shildi
  const [showPass, setShowPass] = useState(false);

  const loadTeachers = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ limit: '100' });
      if (search) params.set('search', search);
      
      const res = await api.get(`/teachers?${params}`);
      
      let teachersList = [];
      
      if (Array.isArray(res)) {
        teachersList = res;
      } else if (res?.data && Array.isArray(res.data)) {
        teachersList = res.data;
      } else if (res?.data?.data && Array.isArray(res.data.data)) {
        teachersList = res.data.data;
      } else {
        teachersList = [];
      }
      
      setRows(teachersList);
    } catch (err: any) {
      console.error('❌ Error loading teachers:', err);
      setError(err?.message || 'Ma\'lumotlarni yuklashda xatolik');
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeachers();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => loadTeachers(), 400);
    return () => clearTimeout(timer);
  }, [search]);

  // ── Modal helpers ────────────────────────────────────────────────
  const closeModal = () => {
    setModal(null);
    setTarget(null);
    setModalError('');
    setSuccess('');
    setShowPass(false);
  };

  const openCreate = () => {
    setForm({
      firstName: '',
      lastName: '',
      phoneDigits: '',
      password: '',
      monthlySalary: '',
      specialization: '',
    });
    setModal('create');
    setShowPass(false);
  };

  const openEdit = (t: Teacher) => {
    setTarget(t);
    const phone = (t.phone || '').replace('+998', '').replace(/\D/g, '');
    setForm({
      firstName: t.firstName || '',
      lastName: t.lastName || '',
      phoneDigits: phone,
      password: '',
      monthlySalary: t.monthlySalary ? String(t.monthlySalary) : '',
      specialization: t.specialization || '',
    });
    setModal('edit');
    setShowPass(false);
  };

  const openDelete = (t: Teacher) => {
    setTarget(t);
    setModal('delete');
  };

  // ── Handlers ──────────────────────────────────────────────────────
  const handlePhoneChange = (digits: string) => {
    const cleaned = digits.replace(/\D/g, '');
    if (cleaned.length <= PHONE_DIGITS) {
      setForm((f) => ({ ...f, phoneDigits: cleaned }));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');
    setSuccess('');

    if (!form.firstName.trim()) {
      setModalError('Ism majburiy');
      return;
    }
    if (!form.lastName.trim()) {
      setModalError('Familiya majburiy');
      return;
    }
    if (form.phoneDigits.length !== PHONE_DIGITS) {
      setModalError(`Telefon raqam to'liq emas — ${PHONE_DIGITS} ta raqam kiriting`);
      return;
    }
    if (modal === 'create' && (!form.password || form.password.length < 6)) {
      setModalError('Parol kamida 6 ta belgi bo\'lishi kerak');
      return;
    }
    if (!form.monthlySalary || Number(form.monthlySalary) <= 0) {
      setModalError("Maosh miqdori to'g'ri emas");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: `+998${form.phoneDigits}`,
        monthlySalary: Number(form.monthlySalary),
        specialization: form.specialization || 'backend',
      };

      if (modal === 'create') {
        (payload as any).password = form.password;
        await api.post('/teachers', payload);
        setSuccess("✅ O'qituvchi muvaffaqiyatli qo'shildi!");
      } else if (modal === 'edit' && target) {
        await api.put(`/teachers/${target.id}`, payload);
        setSuccess("✅ O'qituvchi ma'lumotlari yangilandi!");
      }

      setTimeout(() => {
        closeModal();
        loadTeachers();
      }, 500);
    } catch (err: any) {
      setModalError(err?.message || 'Xatolik yuz berdi');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!target) return;
    setSaving(true);
    setModalError('');
    setSuccess('');

    try {
      await api.delete(`/teachers/${target.id}`);
      setSuccess("✅ O'qituvchi o'chirildi!");
      setTimeout(() => {
        closeModal();
        loadTeachers();
      }, 500);
    } catch (err: any) {
      setModalError(err?.message || "O'chirishda xatolik");
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (date: string) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('uz-UZ', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const totalSalary = rows.reduce((sum, t) => sum + (t.monthlySalary || 0), 0);
  const avgSalary = rows.length > 0 ? Math.round(totalSalary / rows.length) : 0;
  const activeCount = rows.filter((t) => t.isActive).length;

  // ── Loading State ──
  if (loading && rows.length === 0) {
    return (
      <div className="min-h-screen bg-[#060b14] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin shadow-[0_0_20px_rgba(0,245,255,0.05)] mx-auto" />
          <p className="text-gray-400 mt-4 text-sm font-mono animate-pulse">Yuklanmoqda...</p>
        </div>
      </div>
    );
  }

  // ── Error State ──
  if (error) {
    return (
      <div className="min-h-screen bg-[#060b14] p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6 text-center">
            <div className="text-4xl mb-4">⚠️</div>
            <h2 className="text-xl font-semibold text-red-400 mb-2">Xatolik yuz berdi</h2>
            <p className="text-gray-400">{error}</p>
            <button 
              onClick={() => { setError(null); loadTeachers(); }}
              className="mt-4 px-6 py-2 bg-cyan-500/20 text-cyan-400 rounded-xl hover:bg-cyan-500/30 transition"
            >
              Qayta urinish
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#060b14] p-6 overflow-x-hidden">
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes glowPulse { 0%,100%{box-shadow:0 0 8px rgba(167,139,250,0.06)} 50%{box-shadow:0 0 25px rgba(167,139,250,0.12)} }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        @keyframes particleFloat { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(20px,-20px) scale(1.2)} }
        @keyframes scanLine { 0%{top:-2px} 100%{top:100%} }
        
        .anim { animation: fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) both; }
        .float { animation: float 3s ease-in-out infinite; }
        
        .particle-container {
          position: fixed; inset: 0; pointer-events: none; z-index: 0;
          overflow: hidden;
        }
        .particle {
          position: absolute; border-radius: 50%;
          background: radial-gradient(circle, rgba(167,139,250,0.12), transparent 70%);
          animation: particleFloat 8s ease-in-out infinite;
        }
        .particle:nth-child(1) { width: 60px; height: 60px; top: 10%; left: 5%; animation-delay: 0s; }
        .particle:nth-child(2) { width: 80px; height: 80px; top: 60%; right: 8%; animation-delay: 2s; background: radial-gradient(circle, rgba(0,212,255,0.1), transparent 70%); }
        .particle:nth-child(3) { width: 40px; height: 40px; bottom: 20%; left: 15%; animation-delay: 4s; background: radial-gradient(circle, rgba(0,255,136,0.08), transparent 70%); }
        .particle:nth-child(4) { width: 100px; height: 100px; top: 30%; right: 20%; animation-delay: 1s; background: radial-gradient(circle, rgba(255,60,120,0.05), transparent 70%); }
        
        .scan-line {
          position: fixed; left: 0; right: 0; height: 1px;
          background: linear-gradient(90deg, transparent, rgba(167,139,250,0.06), transparent);
          pointer-events: none; z-index: 1;
          animation: scanLine 6s linear infinite;
        }
        
        .stat-card {
          background: rgba(10,14,24,0.6);
          border: 1px solid rgba(167,139,250,0.04);
          border-radius: 16px;
          padding: 18px 22px;
          backdrop-filter: blur(12px);
          display: flex;
          align-items: center;
          gap: 16px;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
          cursor: default;
          transform-style: preserve-3d;
        }
        .stat-card:hover {
          transform: translateY(-3px) scale(1.02);
          border-color: rgba(167,139,250,0.1);
          box-shadow: 0 8px 30px rgba(0,0,0,0.3);
        }
        .stat-icon {
          width: 44px; height: 44px; border-radius: 14px;
          display: flex; align-items: center; justify-content: center;
          font-size: 22px; border: 1px solid; flex-shrink: 0;
          background: rgba(167,139,250,0.02);
          transition: transform 0.3s ease;
        }
        .stat-card:hover .stat-icon { transform: scale(1.1) rotate(-5deg); }
        .stat-value { font-size: 24px; font-weight: 700; color: #e8f0ff; letter-spacing: -0.02em; line-height: 1.2; }
        .stat-label { font-size: 10.5px; color: #5a6a80; text-transform: uppercase; letter-spacing: 0.06em; margin-top: 2px; font-weight: 600; }
        .stat-trend {
          font-size: 11px; font-weight: 600; display: flex; align-items: center; gap: 3px;
          margin-top: 6px; padding: 2px 8px; border-radius: 20px; width: fit-content;
        }
        .stat-trend.up { color: #00ff88; background: rgba(0,255,136,0.06); }
        .stat-trend.down { color: #ff3c78; background: rgba(255,60,120,0.06); }
        
        .search-wrap { position: relative; flex: 1; min-width: 200px; }
        .search-icon {
          position: absolute; left: 14px; top: 50%; transform: translateY(-50%);
          width: 16px; height: 16px; color: #5a6a80; pointer-events: none;
        }
        .search-input {
          width: 100%; height: 40px; padding: 0 16px 0 42px;
          background: rgba(10,14,24,0.5); border: 1px solid rgba(167,139,250,0.05);
          border-radius: 18px; color: #e8f0ff; font-size: 13px; outline: none;
          transition: all 0.2s; font-family: inherit;
        }
        .search-input:focus { border-color: rgba(167,139,250,0.15); box-shadow: 0 0 0 3px rgba(167,139,250,0.03); }
        .search-input::placeholder { color: #3a4a60; }
        
        .add-btn {
          height: 40px; padding: 0 22px; border-radius: 18px;
          background: linear-gradient(135deg, #a78bfa, #7c3aed);
          color: #fff; border: none; font-size: 13px; font-weight: 700;
          cursor: pointer; display: flex; align-items: center; gap: 8px;
          transition: all 0.25s; font-family: inherit;
          box-shadow: 0 2px 16px rgba(167,139,250,0.15);
        }
        .add-btn:hover { box-shadow: 0 4px 28px rgba(167,139,250,0.3); transform: translateY(-2px); }
        
        .action-btn {
          height: 32px; padding: 0 12px; border-radius: 10px;
          font-size: 11px; font-weight: 600; border: 1px solid;
          cursor: pointer; font-family: inherit; transition: all 0.2s;
          display: inline-flex; align-items: center; gap: 4px; background: transparent;
        }
        .action-btn:hover { transform: scale(1.05); }
        .action-btn.edit { color: #a78bfa; border-color: rgba(167,139,250,0.12); }
        .action-btn.edit:hover { background: rgba(167,139,250,0.06); border-color: rgba(167,139,250,0.3); }
        .action-btn.delete { color: #ff3c78; border-color: rgba(255,60,120,0.12); }
        .action-btn.delete:hover { background: rgba(255,60,120,0.06); border-color: rgba(255,60,120,0.3); }
        
        .table-wrap {
          overflow-x: auto; border-radius: 16px;
          border: 1px solid rgba(167,139,250,0.04);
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
        .table tr:hover td { background: rgba(167,139,250,0.01); }
        .row-anim { animation: fadeUp 0.4s ease both; }
        
        .phone-wrap {
          display: flex; align-items: center; height: 42px;
          background: rgba(10,14,24,0.5); border: 1px solid rgba(167,139,250,0.05);
          border-radius: 14px; overflow: hidden; transition: all 0.2s;
        }
        .phone-wrap:focus-within { border-color: rgba(167,139,250,0.2); box-shadow: 0 0 0 3px rgba(167,139,250,0.03); }
        .phone-prefix {
          padding: 0 14px; height: 100%; display: flex; align-items: center;
          font-size: 13px; font-weight: 600; color: #a78bfa;
          background: rgba(167,139,250,0.04); border-right: 1px solid rgba(167,139,250,0.05);
          flex-shrink: 0; user-select: none;
        }
        .phone-input {
          flex: 1; height: 100%; padding: 0 14px; background: transparent;
          border: none; outline: none; color: #e8f0ff; font-size: 13.5px;
          font-family: inherit; letter-spacing: 0.03em;
        }
        .phone-input::placeholder { color: #3a4a60; }
        .phone-counter { padding: 0 14px; font-size: 11px; color: #5a6a80; flex-shrink: 0; }
        .phone-counter.done { color: #00ff88; }
        
        .pass-wrap { position: relative; }
        .pass-toggle {
          position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
          background: none; border: none; cursor: pointer; color: #5a6a80;
          display: flex; align-items: center; transition: color 0.2s;
          padding: 4px;
        }
        .pass-toggle:hover { color: #a78bfa; }
        
        .modal-overlay {
          position: fixed; inset: 0; z-index: 50;
          display: flex; align-items: center; justify-content: center;
          padding: 20px; background: rgba(0,0,0,0.85); backdrop-filter: blur(10px);
          animation: fadeIn 0.2s ease;
        }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        .modal-box {
          background: rgba(10,14,24,0.96); border: 1px solid rgba(167,139,250,0.06);
          border-radius: 22px; padding: 28px 32px; max-width: 480px; width: 100%;
          max-height: 90vh; overflow-y: auto; box-shadow: 0 0 80px rgba(0,0,0,0.5);
          position: relative; animation: modalEnter 0.3s cubic-bezier(0.34,1.56,0.64,1);
        }
        @keyframes modalEnter { from{opacity:0;transform:scale(0.95) translateY(10px)} to{opacity:1;transform:scale(1) translateY(0)} }
        .modal-box::before {
          content: ''; position: absolute; top: 0; left: 0; right: 0;
          height: 2px; background: linear-gradient(90deg, #a78bfa, #7c3aed, #ff3c78);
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
        .form-input:focus { border-color: rgba(167,139,250,0.08); box-shadow: 0 0 0 3px rgba(167,139,250,0.02); }
        .form-input::placeholder { color: #3a4a60; }
        .form-select {
          width: 100%; height: 40px; padding: 0 14px;
          background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.04);
          border-radius: 12px; color: #c8d0e0; font-size: 13px;
          outline: none; transition: all 0.2s; font-family: inherit;
          appearance: none; cursor: pointer;
        }
        .form-select:focus { border-color: rgba(167,139,250,0.08); }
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
          background: linear-gradient(135deg, #a78bfa, #7c3aed);
          color: #fff; box-shadow: 0 2px 12px rgba(167,139,250,0.08);
        }
        .btn-primary:hover:not(:disabled) { box-shadow: 0 4px 20px rgba(167,139,250,0.15); transform: translateY(-2px); }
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
        
        .empty-state { text-align: center; padding: 48px 20px; }
        .empty-icon { font-size: 48px; margin-bottom: 12px; opacity: 0.5; }
        .empty-title { font-size: 16px; font-weight: 600; color: #5a6a80; }
        .empty-desc { font-size: 12.5px; color: #3a4a60; margin-top: 4px; }
        
        .avatar {
          border-radius: 12px; display: flex; align-items: center; justify-content: center;
          font-weight: 700; color: #fff; flex-shrink: 0;
          background: linear-gradient(135deg, #a78bfa, #7c3aed);
          font-size: 11px;
          transition: transform 0.3s ease;
        }
        .avatar-md { width: 34px; height: 34px; font-size: 11px; }
        
        .salary-tag {
          font-family: 'JetBrains Mono', monospace;
          font-weight: 700;
          color: #00ff88;
          font-size: 14px;
        }
        .salary-progress {
          width: 80px; height: 4px; background: rgba(255,255,255,0.05);
          border-radius: 2px; overflow: hidden;
          margin-top: 4px;
        }
        .salary-progress-fill {
          height: 100%; border-radius: 2px;
          transition: width 0.8s cubic-bezier(0.16,1,0.3,1);
        }
        
        .glow-ring {
          position: absolute; top: -50%; right: -50%; width: 100%; height: 100%;
          border-radius: 50%; background: radial-gradient(circle, rgba(167,139,250,0.03), transparent 70%);
          pointer-events: none; transition: transform 0.6s ease;
        }
        .stat-card:hover .glow-ring { transform: scale(1.2); }
        
        @media (max-width: 768px) {
          .form-row { grid-template-columns: 1fr; }
          .modal-box { padding: 18px 20px; margin: 10px; }
          .stat-card { padding: 12px 14px; gap: 10px; }
          .stat-value { font-size: 18px; }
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
      </div>

      {/* ── HEADER ── */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 anim" style={{ position: 'relative', zIndex: 1 }}>
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <span className="text-purple-400 font-mono text-xl animate-pulse">&gt;</span>
            O'qituvchilar
            <span className="text-purple-400 font-mono text-lg animate-pulse">_</span>
          </h1>
          <p className="text-sm text-gray-400">Barcha o'qituvchilar ro'yxati va boshqaruvi</p>
        </div>
        <button className="add-btn" onClick={openCreate}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          O'qituvchi qo'shish
        </button>
      </div>

      {/* ── STATS CARDS ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 anim" style={{ animationDelay: '0.05s', position: 'relative', zIndex: 1 }}>
        {[
          { label: 'Jami o\'qituvchilar', value: rows.length, icon: '👩‍🏫', color: '#a78bfa', trend: '+8%', trendUp: true },
          { label: 'Faol', value: activeCount, icon: '⚡', color: '#00ff88', trend: '+5%', trendUp: true },
          { label: 'O\'rtacha maosh', value: avgSalary, icon: '💰', color: '#00d4ff', trend: '+3%', trendUp: true },
          { label: 'Jami maosh', value: totalSalary, icon: '📊', color: '#ffb84d', trend: '+6%', trendUp: true },
        ].map((s, i) => (
          <div
            key={i}
            className="stat-card anim"
            style={{ animationDelay: `${0.05 + i * 0.05}s`, '--stat-color': s.color } as any}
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

      {/* ── TOOLBAR ── */}
      <div className="flex flex-wrap items-center gap-3 mb-5 anim" style={{ animationDelay: '0.1s', position: 'relative', zIndex: 1 }}>
        <div className="search-wrap">
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            className="search-input"
            placeholder="Ism, familiya yoki telefon..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span className="text-sm text-gray-500 ml-auto">
          Jami: <span className="text-purple-400 font-medium">{rows.length}</span> ta
        </span>
      </div>

      {/* ── TABLE ── */}
      <div className="table-wrap anim" style={{ animationDelay: '0.15s', position: 'relative', zIndex: 1 }}>
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-2 border-purple-500/20 border-t-purple-400 rounded-full animate-spin shadow-[0_0_20px_rgba(167,139,250,0.05)]" />
          </div>
        ) : rows.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon float">📭</div>
            <div className="empty-title">O'qituvchilar yo'q</div>
            <div className="empty-desc">
              {search ? `"${search}" bo'yicha natija yo'q` : 'Yangi o\'qituvchi qo\'shish uchun tugmani bosing'}
            </div>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Ism Familiya</th>
                <th>Telefon</th>
                <th>Maosh</th>
                <th>Qo'shilgan</th>
                <th style={{ textAlign: 'right' }}>Amallar</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t, i) => (
                <tr
                  key={t.id}
                  className="row-anim"
                  style={{ animationDelay: `${i * 20}ms` }}
                  onMouseEnter={() => setHoveredCard(t.id)}
                  onMouseLeave={() => setHoveredCard(null)}
                >
                  <td>
                    <div className="flex items-center gap-3">
                      <div
                        className="avatar avatar-md"
                        style={{
                          transform: hoveredCard === t.id ? 'scale(1.1) rotate(-3deg)' : 'scale(1)',
                          transition: 'transform 0.3s ease',
                        }}
                      >
                        {t.firstName?.[0]}{t.lastName?.[0]}
                      </div>
                      <span className="font-medium text-gray-200">
                        {t.firstName} {t.lastName}
                      </span>
                      {!t.isActive && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30">
                          Bloklangan
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="text-gray-400 font-mono text-sm">{t.phone || '—'}</td>
                  <td>
                    <div>
                      <span className="salary-tag">{t.monthlySalary?.toLocaleString() ?? 0} so'm</span>
                      <SalaryProgress salary={t.monthlySalary || 0} />
                    </div>
                  </td>
                  <td className="text-xs text-gray-500 font-mono">{formatDate(t.createdAt)}</td>
                  <td>
                    <div className="flex items-center justify-end gap-1.5">
                      <button className="action-btn edit" onClick={() => openEdit(t)} title="Tahrirlash">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button className="action-btn delete" onClick={() => openDelete(t)} title="O'chirish">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ── CREATE/EDIT MODAL ── */}
      {(modal === 'create' || modal === 'edit') && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && closeModal()}>
          <div className="modal-box">
            <div className="modal-title">{modal === 'create' ? '➕ Yangi o\'qituvchi' : '✏️ Tahrirlash'}</div>
            <div className="modal-sub">
              {modal === 'create' ? 'Parol orqali tizimga kiradi' : "Ma'lumotlarni yangilang"}
            </div>
            <form onSubmit={handleSave}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">
                    Ism <span className="text-red-400">*</span>
                  </label>
                  <input
                    className="form-input"
                    placeholder="Alisher"
                    value={form.firstName}
                    onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">
                    Familiya <span className="text-red-400">*</span>
                  </label>
                  <input
                    className="form-input"
                    placeholder="Karimov"
                    value={form.lastName}
                    onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Telefon <span className="text-red-400">*</span>
                </label>
                <div className="phone-wrap">
                  <div className="phone-prefix">+998</div>
                  <input
                    className="phone-input"
                    type="tel"
                    inputMode="numeric"
                    placeholder="90 123 45 67"
                    value={form.phoneDigits}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    maxLength={PHONE_DIGITS}
                    required
                  />
                  <div className={`phone-counter ${form.phoneDigits.length === PHONE_DIGITS ? 'done' : ''}`}>
                    {form.phoneDigits.length}/{PHONE_DIGITS}
                  </div>
                </div>
              </div>

              {modal === 'create' && (
                <div className="form-group">
                  <label className="form-label">
                    Parol <span className="text-red-400">*</span>
                    <span className="text-gray-500 text-xs font-normal ml-1">(6–15 belgi)</span>
                  </label>
                  <div className="pass-wrap">
                    <input
                      className="form-input"
                      type={showPass ? 'text' : 'password'}
                      placeholder="••••••"
                      value={form.password}
                      onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                      required={modal === 'create'}
                      minLength={6}
                    />
                    <button type="button" className="pass-toggle" onClick={() => setShowPass((p) => !p)}>
                      {showPass ? (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                          <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                          <line x1="1" y1="1" x2="23" y2="23" />
                        </svg>
                      ) : (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      )}
                    </button>
                  </div>
                  {form.password.length > 0 && (
                    <div className="flex gap-1 mt-2">
                      {[...Array(3)].map((_, i) => {
                        const level =
                          form.password.length < 6 ? 0 : form.password.length <= 8 ? 1 : form.password.length <= 11 ? 2 : 3;
                        return (
                          <div
                            key={i}
                            className="flex-1 h-1 rounded-full transition-all duration-300"
                            style={{
                              background:
                                i < level
                                  ? level === 1
                                    ? '#ff3c78'
                                    : level === 2
                                    ? '#ffb84d'
                                    : '#00ff88'
                                  : 'rgba(255,255,255,0.04)',
                            }}
                          />
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <div className="form-group">
                <label className="form-label">
                  Mutaxassislik <span className="text-red-400">*</span>
                </label>
                <select
                  className="form-select"
                  value={form.specialization}
                  onChange={(e) => setForm((f) => ({ ...f, specialization: e.target.value }))}
                  required
                >
                  <option value="">Mutaxassislik tanlang</option>
                  <option value="backend">Backend</option>
                  <option value="frontend">Frontend</option>
                  <option value="fullstack">Full Stack</option>
                  <option value="design">Dizayn</option>
                  <option value="english">Ingliz tili</option>
                  <option value="math">Matematika</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Oylik maosh <span className="text-red-400">*</span>
                </label>
                <input
                  className="form-input"
                  type="number"
                  min="1"
                  step="100000"
                  placeholder="5 000 000"
                  value={form.monthlySalary}
                  onChange={(e) => setForm((f) => ({ ...f, monthlySalary: e.target.value }))}
                  required
                />
              </div>

              {modalError && (
                <div className="error-text">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  {modalError}
                </div>
              )}

              {success && (
                <div className="success-text">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  {success}
                </div>
              )}

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={closeModal}>
                  Bekor qilish
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={saving}>
                  {saving ? '⏳ Saqlanmoqda...' : modal === 'create' ? "✅ Qo'shish" : '💾 Saqlash'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── DELETE MODAL ── */}
      {modal === 'delete' && target && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-box" style={{ maxWidth: 380 }}>
            <div className="text-center">
              <div className="w-14 h-14 mx-auto rounded-full bg-red-500/20 flex items-center justify-center border border-red-500/30 shadow-[0_0_30px_rgba(239,68,68,0.08)]">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ff3c78" strokeWidth="2.5">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
              </div>
              <div className="modal-title" style={{ color: '#ff3c78' }}>
                O'qituvchini o'chirish
              </div>
              <div className="modal-sub">
                <strong className="text-white">
                  {target.firstName} {target.lastName}
                </strong>{' '}
                ni o'chirmoqchimisiz?
                <br />
                <span className="text-xs text-gray-500">Bu amalni qaytarib bo'lmaydi</span>
              </div>
              {modalError && (
                <div className="error-text text-sm">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  {modalError}
                </div>
              )}
              {success && (
                <div className="success-text text-sm">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  {success}
                </div>
              )}
              <div className="modal-actions">
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={closeModal} disabled={saving}>
                  Bekor qilish
                </button>
                <button className="btn btn-danger" style={{ flex: 1 }} onClick={handleDelete} disabled={saving}>
                  {saving ? (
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
    </div>
  );
}