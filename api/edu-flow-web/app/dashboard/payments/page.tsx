// edu-flow-web/app/dashboard/payments/page.tsx
'use client';

import { useEffect, useState, useRef } from 'react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import {
  PlusIcon,
  MagnifyingGlassIcon,
  CheckIcon,
  XMarkIcon,
  PencilIcon,
  TrashIcon,
  CurrencyDollarIcon,
  UserGroupIcon,
  CalendarIcon,
  BanknotesIcon,
  CreditCardIcon,
  ExclamationTriangleIcon,
  UserIcon,
  ChatBubbleLeftRightIcon,
  AcademicCapIcon,
} from '@heroicons/react/24/outline';

type PaymentType = 'STUDENT_INCOME' | 'TEACHER_EXPENSE' | 'OTHER_EXPENSE';
type PaymentStatus = 'PENDING' | 'CONFIRMED' | 'REJECTED' | 'REFUNDED';

interface Payment {
  id: string;
  type: PaymentType;
  amount: number;
  method: string;
  paymentDate: string;
  comment?: string;
  description?: string;
  status: PaymentStatus;
  student?: { id: string; firstName: string; lastName: string; phone: string; isFrozen: boolean; isActive: boolean };
  teacher?: { id: string; firstName: string; lastName: string; phone: string };
  confirmedAt?: string;
  createdAt: string;
}

interface Stats {
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  confirmedCount: number;
}

const TABS: { key: PaymentType; label: string; icon: string; color: string; placeholder: string }[] = [
  { key: 'STUDENT_INCOME', label: 'Talabalar', icon: '🎓', color: '#00ff88', placeholder: 'Talaba tanlang' },
  { key: 'TEACHER_EXPENSE', label: "O'qituvchilar", icon: '👨‍🏫', color: '#00d4ff', placeholder: 'O\'qituvchi tanlang' },
  { key: 'OTHER_EXPENSE', label: 'Boshqalar', icon: '📋', color: '#a78bfa', placeholder: 'Tavsif kiriting' },
];

const METHOD_LABELS: Record<string, string> = {
  CASH: 'Naqd',
  CARD: 'Karta',
  TRANSFER: "O'tkazma",
};

const METHOD_ICONS: Record<string, string> = {
  CASH: '💵',
  CARD: '💳',
  TRANSFER: '🏦',
};

const STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: '⏳ Kutilmoqda',
  CONFIRMED: '✅ Tasdiqlangan',
  REJECTED: '❌ Rad etilgan',
  REFUNDED: '🔄 Qaytarilgan',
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
      el.style.transform = `perspective(800px) rotateX(${y * -8}deg) rotateY(${x * 8}deg) scale(1.02)`;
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

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('uz-UZ', {
    style: 'currency',
    currency: 'UZS',
    minimumFractionDigits: 0,
  }).format(amount);
}

export default function PaymentsPage() {
  const { logout, getToken } = useAuthStore();
  const [tab, setTab] = useState<PaymentType>('STUDENT_INCOME');
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [students, setStudents] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [debtors, setDebtors] = useState<any[]>([]);
  const [showDebtors, setShowDebtors] = useState(false);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  // ── Modal states ──
  const [modal, setModal] = useState<'create' | 'edit' | 'confirm' | 'reject' | 'refund' | null>(null);
  const [target, setTarget] = useState<Payment | null>(null);

  // ── Dropdown states ──
  const [personSearch, setPersonSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<any>(null);

  const [form, setForm] = useState({
    studentId: '',
    teacherId: '',
    description: '',
    amount: '',
    method: 'CASH',
    paymentDate: new Date().toISOString().split('T')[0],
    comment: '',
  });
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');
  const [success, setSuccess] = useState('');

  const tiltRef = useTilt(true);

  // ── Loaders ───────────────────────────────────────────────────────
  const loadPayments = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getToken();
      console.log('🔑 Token:', token ? '✅ Bor' : '❌ Yo\'q');

      const res = await api.get(`/payments?type=${tab}&limit=100${search ? `&search=${search}` : ''}`);
      const data = res?.data?.data || res?.data || res || [];
      setPayments(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error('❌ Error loading payments:', err);
      const errorMessage = err?.message || 'To\'lovlarni yuklashda xatolik';

      if (errorMessage.includes('Session expired') ||
        errorMessage.includes('401') ||
        errorMessage.includes('Token yaroqsiz')) {
        setError('Sessiya muddati tugagan. Iltimos, qayta kiring.');
        setTimeout(() => {
          logout();
          window.location.href = '/auth/login';
        }, 1500);
      } else {
        setError(errorMessage);
      }
      setPayments([]);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const res = await api.get('/payments/stats');
      setStats(res?.data || res || null);
    } catch (err) {
      console.error('❌ Error loading stats:', err);
      setStats(null);
    }
  };

  const loadDebtors = async () => {
    try {
      const res = await api.get('/payments/debtors');
      const data = res?.data || res || [];
      setDebtors(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('❌ Error loading debtors:', err);
      setDebtors([]);
    }
  };

  const loadPeople = async () => {
    try {
      const [s, t] = await Promise.all([
        api.get('/students?limit=200'),
        api.get('/teachers?limit=200'),
      ]);
      setStudents(s?.data?.data || s?.data || []);
      setTeachers(t?.data?.data || t?.data || []);
    } catch (err) {
      console.error('❌ Error loading people:', err);
      setStudents([]);
      setTeachers([]);
    }
  };

  // ── Effects ──
  useEffect(() => {
    loadPayments();
    loadStats();
    loadPeople();
    loadDebtors();
  }, [tab]);

  useEffect(() => {
    const timer = setTimeout(loadPayments, 400);
    return () => clearTimeout(timer);
  }, [search]);

  // ── Modal helpers ────────────────────────────────────────────────
  const closeModal = () => {
    setModal(null);
    setTarget(null);
    setSelectedPerson(null);
    setPersonSearch('');
    setShowDropdown(false);
    setModalError('');
    setSuccess('');
  };

  const openCreate = () => {
    setForm({
      studentId: '',
      teacherId: '',
      description: '',
      amount: '',
      method: 'CASH',
      paymentDate: new Date().toISOString().split('T')[0],
      comment: '',
    });
    setSelectedPerson(null);
    setPersonSearch('');
    setModal('create');
  };

  const openEdit = (p: Payment) => {
    setTarget(p);
    setForm({
      studentId: p.student?.id || '',
      teacherId: p.teacher?.id || '',
      description: p.description || '',
      amount: String(p.amount),
      method: p.method,
      paymentDate: p.paymentDate?.split('T')[0] || '',
      comment: p.comment || '',
    });
    if (p.student) {
      setSelectedPerson(p.student);
      setPersonSearch(`${p.student.firstName} ${p.student.lastName}`);
    } else if (p.teacher) {
      setSelectedPerson(p.teacher);
      setPersonSearch(`${p.teacher.firstName} ${p.teacher.lastName}`);
    }
    setModal('edit');
  };

  // ── Person selection ──
  const getFilteredPeople = () => {
    if (tab === 'STUDENT_INCOME') {
      return students.filter(s =>
        `${s.firstName} ${s.lastName} ${s.phone}`
          .toLowerCase()
          .includes(personSearch.toLowerCase())
      );
    } else if (tab === 'TEACHER_EXPENSE') {
      return teachers.filter(t =>
        `${t.firstName} ${t.lastName} ${t.phone}`
          .toLowerCase()
          .includes(personSearch.toLowerCase())
      );
    }
    return [];
  };

  const selectPerson = (person: any) => {
    setSelectedPerson(person);
    if (tab === 'STUDENT_INCOME') {
      setForm(f => ({ ...f, studentId: person.id }));
    } else if (tab === 'TEACHER_EXPENSE') {
      setForm(f => ({ ...f, teacherId: person.id }));
    }
    setPersonSearch(`${person.firstName} ${person.lastName}`);
    setShowDropdown(false);
  };

  const filteredPeople = getFilteredPeople();
  const currentTab = TABS.find(t => t.key === tab);

  // ── Handlers ──────────────────────────────────────────────────────
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.amount || Number(form.amount) <= 0) {
      setModalError("Miqdor kiriting");
      return;
    }

    if (tab === 'STUDENT_INCOME' && !form.studentId) {
      setModalError("Talaba tanlang");
      return;
    }

    if (tab === 'TEACHER_EXPENSE' && !form.teacherId) {
      setModalError("O'qituvchi tanlang");
      return;
    }

    if (tab === 'OTHER_EXPENSE' && !form.description.trim()) {
      setModalError("Tavsif kiriting");
      return;
    }

    setSaving(true);
    setModalError('');
    setSuccess('');

    try {
      const payload = {
        type: tab,
        studentId: tab === 'STUDENT_INCOME' ? form.studentId : null,
        teacherId: tab === 'TEACHER_EXPENSE' ? form.teacherId : null,
        description: tab === 'OTHER_EXPENSE' ? form.description : null,
        amount: Number(form.amount),
        method: form.method,
        paymentDate: form.paymentDate,
        comment: form.comment || null,
      };

      if (modal === 'create') {
        await api.post('/payments', payload);
        setSuccess("✅ To'lov yaratildi!");
      } else if (modal === 'edit' && target) {
        await api.put(`/payments/${target.id}`, payload);
        setSuccess("✅ To'lov yangilandi!");
      }

      setTimeout(() => {
        closeModal();
        loadPayments();
        loadStats();
        loadDebtors();
      }, 500);
    } catch (err: any) {
      setModalError(err?.message || 'Xatolik yuz berdi');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirm = async () => {
    if (!target) return;
    setSaving(true);
    setModalError('');
    setSuccess('');

    try {
      await api.post(`/payments/${target.id}/confirm`);
      setSuccess("✅ To'lov tasdiqlandi!");
      setTimeout(() => {
        closeModal();
        loadPayments();
        loadStats();
        loadDebtors();
      }, 500);
    } catch (err: any) {
      setModalError(err?.message || 'Xatolik yuz berdi');
    } finally {
      setSaving(false);
    }
  };

  const handleReject = async () => {
    if (!target) return;
    setSaving(true);
    setModalError('');
    setSuccess('');

    try {
      await api.post(`/payments/${target.id}/reject`);
      setSuccess("❌ To'lov rad etildi!");
      setTimeout(() => {
        closeModal();
        loadPayments();
        loadStats();
        loadDebtors();
      }, 500);
    } catch (err: any) {
      setModalError(err?.message || 'Xatolik yuz berdi');
    } finally {
      setSaving(false);
    }
  };

  // ✅ handleRefund - BIR MARTA
  const handleRefund = async () => {
    if (!target) return;
    setSaving(true);
    setModalError('');
    setSuccess('');

    try {
      await api.post(`/payments/${target.id}/refund`);
      setSuccess("🔄 To'lov qaytarildi!");
      setTimeout(() => {
        closeModal();
        loadPayments();
        loadStats();
        loadDebtors();
      }, 500);
    } catch (err: any) {
      setModalError(err?.message || 'Xatolik yuz berdi');
    } finally {
      setSaving(false);
    }
  };

  // ✅ handleDelete - BIR MARTA (handleRefund dan keyin)
  const handleDelete = async (id: string) => {
    if (!confirm('To\'lovni o\'chirishni tasdiqlaysizmi?')) return;

    setSaving(true);
    setModalError('');
    setSuccess('');

    try {
      await api.delete(`/payments/${id}`);
      setSuccess("✅ To'lov o'chirildi!");
      setTimeout(() => {
        closeModal();
        loadPayments();
        loadStats();
        loadDebtors();
      }, 500);
    } catch (err: any) {
      setModalError(err?.message || 'Xatolik yuz berdi');
    } finally {
      setSaving(false);
    }
  };

  // ── Helpers ───────────────────────────────────────────────────────
  const getStatusBadge = (status: PaymentStatus) => {
    const map: Record<PaymentStatus, string> = {
      PENDING: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/20 shadow-[0_0_15px_rgba(234,179,8,0.05)]',
      CONFIRMED: 'bg-green-500/15 text-green-400 border-green-500/20 shadow-[0_0_15px_rgba(34,197,94,0.05)]',
      REJECTED: 'bg-red-500/15 text-red-400 border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.05)]',
      REFUNDED: 'bg-blue-500/15 text-blue-400 border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.05)]',
    };
    return (
      <span className={`px-2.5 py-0.5 text-xs font-medium rounded-full border ${map[status] || map.PENDING}`}>
        <span className="w-1.5 h-1.5 rounded-full inline-block mr-1" style={{
          background: status === 'PENDING' ? '#fbbf24' : status === 'CONFIRMED' ? '#00ff88' : status === 'REJECTED' ? '#ff3c78' : '#60a5fa',
        }} />
        {STATUS_LABELS[status] || status}
      </span>
    );
  };

  const getTypeColor = (type: PaymentType) => {
    const map: Record<PaymentType, string> = {
      STUDENT_INCOME: 'text-emerald-400',
      TEACHER_EXPENSE: 'text-rose-400',
      OTHER_EXPENSE: 'text-orange-400',
    };
    return map[type] || 'text-gray-400';
  };

  const getTypeSign = (type: PaymentType) => {
    return type === 'STUDENT_INCOME' ? '+' : '-';
  };

  const personName = (p: Payment) => {
    if (p.student) return `${p.student.firstName} ${p.student.lastName}`;
    if (p.teacher) return `${p.teacher.firstName} ${p.teacher.lastName}`;
    return p.description || '—';
  };

  // ── Error State ──
  if (error) {
    return (
      <div className="min-h-screen bg-[#060b14] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-red-500/10 border border-red-500/20 rounded-2xl p-8 text-center">
          <div className="text-5xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-red-400 mb-2">Xatolik yuz berdi</h2>
          <p className="text-gray-400 text-sm mb-4">{error}</p>
          {error.includes('Sessiya muddati tugagan') ? (
            <p className="text-gray-500 text-xs">Login sahifasiga o'tilmoqda...</p>
          ) : (
            <button
              onClick={() => { setError(null); loadPayments(); }}
              className="px-6 py-2 bg-cyan-500/20 text-cyan-400 rounded-xl hover:bg-cyan-500/30 transition"
            >
              Qayta urinish
            </button>
          )}
        </div>
      </div>
    );
  }

  // ── Loading State ──
  if (loading && payments.length === 0) {
    return (
      <div className="min-h-screen bg-[#060b14] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin shadow-[0_0_20px_rgba(0,245,255,0.05)] mx-auto" />
          <p className="text-gray-400 mt-4 text-sm font-mono animate-pulse">Yuklanmoqda...</p>
        </div>
      </div>
    );
  }

  // ── MAIN UI ──────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#060b14] p-6 overflow-x-hidden">
      <style>{`
        @keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
        @keyframes glowPulse { 0%,100%{box-shadow:0 0 8px rgba(0,212,255,0.06)} 50%{box-shadow:0 0 25px rgba(0,212,255,0.12)} }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        @keyframes particleFloat { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(20px,-20px) scale(1.2)} }
        @keyframes scanLine { 0%{top:-2px} 100%{top:100%} }
        @keyframes slideDown { from{opacity:0;transform:translateY(-10px) scale(0.95)} to{opacity:1;transform:translateY(0) scale(1)} }
        
        .fade-in { animation: fadeIn 0.4s ease both; }
        .float { animation: float 3s ease-in-out infinite; }
        .slide-down { animation: slideDown 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) both; }
        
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

        .stat-box {
          background: rgba(10,14,24,0.6);
          border: 1px solid rgba(0,212,255,0.04);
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
          perspective: 600px;
        }
        .stat-box:hover {
          transform: translateY(-3px) scale(1.02);
          border-color: rgba(0,212,255,0.1);
          box-shadow: 0 8px 30px rgba(0,0,0,0.3);
        }
        .stat-icon {
          width: 44px; height: 44px; border-radius: 14px;
          display: flex; align-items: center; justify-content: center;
          font-size: 22px; border: 1px solid; flex-shrink: 0;
          background: rgba(0,212,255,0.02);
          transition: transform 0.3s ease;
        }
        .stat-box:hover .stat-icon { transform: scale(1.1) rotate(-5deg); }
        .stat-val { font-size: 22px; font-weight: 700; color: #e8f0ff; letter-spacing: -0.02em; line-height: 1.2; }
        .stat-lbl { font-size: 10px; color: #4a5a70; text-transform: uppercase; letter-spacing: 0.06em; margin-top: 2px; font-weight: 600; }

        .search-input {
          width: 100%; max-width: 280px; height: 38px;
          padding: 0 16px;
          background: rgba(10,14,24,0.5);
          border: 1px solid rgba(0,212,255,0.04);
          border-radius: 14px;
          color: #c8d0e0; font-size: 13px;
          outline: none; transition: all 0.2s;
          font-family: inherit;
        }
        .search-input:focus { border-color: rgba(0,212,255,0.12); box-shadow: 0 0 0 3px rgba(0,212,255,0.02); }
        .search-input::placeholder { color: #3a4a60; }

        .add-btn {
          height: 38px; padding: 0 22px;
          border-radius: 14px;
          background: linear-gradient(135deg, #00ff88, #00cc66);
          color: #060b14; border: none;
          font-size: 13px; font-weight: 700;
          cursor: pointer; display: flex; align-items: center; gap: 6px;
          font-family: inherit;
          box-shadow: 0 2px 16px rgba(0,255,136,0.12);
          transition: all 0.25s ease;
        }
        .add-btn:hover { box-shadow: 0 4px 28px rgba(0,255,136,0.25); transform: translateY(-2px); }

        .tab-btn {
          padding: 6px 18px; border-radius: 10px; border: none;
          cursor: pointer; font-size: 12.5px; font-weight: 500;
          transition: all 0.2s; background: transparent; color: #4a5a70;
          font-family: inherit;
        }
        .tab-btn:hover { color: #c8d0e0; background: rgba(255,255,255,0.02); }
        .tab-btn.active {
          color: #e8f0ff; background: rgba(0,212,255,0.04); border: 1px solid rgba(0,212,255,0.08);
          box-shadow: 0 0 20px rgba(0,212,255,0.02);
        }

        .table-wrap {
          overflow-x: auto; border-radius: 16px;
          border: 1px solid rgba(0,212,255,0.04);
          background: rgba(10,14,24,0.35); backdrop-filter: blur(12px);
        }
        .table { width: 100%; border-collapse: collapse; min-width: 650px; }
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

        .pay-row-3d {
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          transform-style: preserve-3d;
          perspective: 600px;
        }
        .pay-row-3d:hover {
          transform: translateY(-2px) scale(1.01);
          background: rgba(0,212,255,0.02);
        }

        .action-btn {
          padding: 4px 10px; border-radius: 8px;
          font-size: 11px; font-weight: 600;
          border: 1px solid; cursor: pointer;
          background: transparent; transition: all 0.2s;
          font-family: inherit;
        }
        .action-btn:hover { transform: scale(1.05); }
        .action-btn.confirm { color: #00ff88; border-color: rgba(0,255,136,0.1); }
        .action-btn.confirm:hover { background: rgba(0,255,136,0.04); border-color: rgba(0,255,136,0.2); }
        .action-btn.edit { color: #00d4ff; border-color: rgba(0,212,255,0.1); }
        .action-btn.edit:hover { background: rgba(0,212,255,0.04); border-color: rgba(0,212,255,0.2); }
        .action-btn.reject { color: #ff3c78; border-color: rgba(255,60,120,0.1); }
        .action-btn.reject:hover { background: rgba(255,60,120,0.04); border-color: rgba(255,60,120,0.2); }
        .action-btn.refund { color: #f59e0b; border-color: rgba(245,158,11,0.1); }
        .action-btn.refund:hover { background: rgba(245,158,11,0.04); border-color: rgba(245,158,11,0.2); }
        .action-btn.delete { color: #ff3c78; border-color: rgba(255,60,120,0.1); }
        .action-btn.delete:hover { background: rgba(255,60,120,0.04); border-color: rgba(255,60,120,0.2); }

        .avatar {
          border-radius: 12px; display: flex; align-items: center; justify-content: center;
          font-weight: 700; color: #fff; flex-shrink: 0;
          background: linear-gradient(135deg, #00d4ff, #a78bfa);
          font-size: 11px;
          transition: transform 0.3s ease;
          width: 34px; height: 34px;
        }
        .pay-row-3d:hover .avatar { transform: scale(1.1) rotate(-5deg); }

        .modal-overlay {
          position: fixed; inset: 0; z-index: 50;
          display: flex; align-items: center; justify-content: center;
          padding: 20px;
          background: rgba(0,0,0,0.85); backdrop-filter: blur(10px);
          animation: fadeIn 0.2s ease;
        }
        .modal-box {
          background: rgba(10,14,24,0.96); border: 1px solid rgba(0,212,255,0.06);
          border-radius: 22px; padding: 28px 32px; max-width: 440px; width: 100%;
          max-height: 90vh; overflow-y: auto; box-shadow: 0 0 80px rgba(0,0,0,0.5);
          position: relative; animation: modalEnter 0.3s cubic-bezier(0.34,1.56,0.64,1);
        }
        .modal-box::before {
          content: ''; position: absolute; top: 0; left: 0; right: 0;
          height: 2px; background: linear-gradient(90deg, #00d4ff, #a78bfa, #ff3c78);
          border-radius: 22px 22px 0 0; opacity: 0.5;
        }
        @keyframes modalEnter { from{opacity:0;transform:scale(0.95) translateY(10px)} to{opacity:1;transform:scale(1) translateY(0)} }
        .modal-title { font-size: 19px; font-weight: 700; color: #e8f0ff; margin-bottom: 4px; letter-spacing: -0.02em; }
        .modal-sub { font-size: 13px; color: #4a5a70; margin-bottom: 20px; line-height: 1.6; }
        .form-group { margin-bottom: 14px; }
        .form-label { display: block; font-size: 11.5px; font-weight: 600; color: #4a5a70; margin-bottom: 4px; letter-spacing: 0.03em; }
        .form-input {
          width: 100%; height: 38px; padding: 0 14px;
          background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.04);
          border-radius: 12px; color: #c8d0e0; font-size: 13px;
          outline: none; transition: all 0.2s; font-family: inherit;
        }
        .form-input:focus { border-color: rgba(0,212,255,0.08); box-shadow: 0 0 0 3px rgba(0,212,255,0.02); }
        .form-input::placeholder { color: #3a4a60; }
        .form-select {
          width: 100%; height: 38px; padding: 0 14px;
          background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.04);
          border-radius: 12px; color: #c8d0e0; font-size: 13px;
          outline: none; transition: all 0.2s; font-family: inherit;
          appearance: none; cursor: pointer;
        }
        .form-select:focus { border-color: rgba(0,212,255,0.08); }
        .form-select option { background: #0a0e18; color: #c8d0e0; }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .error-text {
          padding: 8px 12px; border-radius: 10px;
          background: rgba(255,60,120,0.04); border: 1px solid rgba(255,60,120,0.06);
          color: #ff3c78; font-size: 12px;
          display: flex; align-items: center; gap: 6px; margin-bottom: 12px;
        }
        .success-text {
          padding: 8px 12px; border-radius: 10px;
          background: rgba(0,255,136,0.04); border: 1px solid rgba(0,255,136,0.06);
          color: #00ff88; font-size: 12px;
          display: flex; align-items: center; gap: 6px; margin-bottom: 12px;
        }
        .modal-actions {
          display: flex; gap: 10px;
          margin-top: 18px; padding-top: 16px;
          border-top: 1px solid rgba(255,255,255,0.02);
        }
        .btn {
          height: 36px; padding: 0 18px; border-radius: 10px;
          font-size: 12.5px; font-weight: 600;
          border: none; cursor: pointer;
          font-family: inherit; transition: all 0.2s;
        }
        .btn:disabled { opacity: 0.4; cursor: not-allowed; transform: none !important; }
        .btn-primary {
          background: linear-gradient(135deg, #00d4ff, #0099cc);
          color: #060b14; box-shadow: 0 2px 12px rgba(0,212,255,0.08);
        }
        .btn-primary:hover:not(:disabled) { box-shadow: 0 4px 20px rgba(0,212,255,0.15); transform: translateY(-2px); }
        .btn-success {
          background: linear-gradient(135deg, #00ff88, #00cc66);
          color: #060b14; box-shadow: 0 2px 12px rgba(0,255,136,0.08);
        }
        .btn-success:hover:not(:disabled) { box-shadow: 0 4px 20px rgba(0,255,136,0.15); transform: translateY(-2px); }
        .btn-danger {
          background: linear-gradient(135deg, #ff3c78, #cc0050);
          color: #fff;
        }
        .btn-danger:hover:not(:disabled) { box-shadow: 0 4px 20px rgba(255,60,120,0.15); transform: translateY(-2px); }
        .btn-secondary {
          background: rgba(255,255,255,0.02); color: #8892b0; border: 1px solid rgba(255,255,255,0.04);
        }
        .btn-secondary:hover:not(:disabled) { background: rgba(255,255,255,0.04); color: #c8d0e0; }
        .btn-warning {
          background: linear-gradient(135deg, #f59e0b, #d97706);
          color: #060b14; box-shadow: 0 2px 12px rgba(245,158,11,0.08);
        }
        .btn-warning:hover:not(:disabled) { box-shadow: 0 4px 20px rgba(245,158,11,0.15); transform: translateY(-2px); }

        .empty-state { text-align: center; padding: 36px 20px; }
        .empty-icon { font-size: 40px; margin-bottom: 8px; opacity: 0.5; }
        .empty-title { font-size: 15px; font-weight: 600; color: #5a6a80; }
        .empty-desc { font-size: 12.5px; color: #3a4a60; }

        .status-dot {
          width: 6px; height: 6px; border-radius: 50%; display: inline-block; margin-right: 4px;
        }
        .status-dot.pending { background: #fbbf24; box-shadow: 0 0 8px rgba(251,191,36,0.2); }
        .status-dot.confirmed { background: #00ff88; box-shadow: 0 0 8px rgba(0,255,136,0.2); }
        .status-dot.rejected { background: #ff3c78; box-shadow: 0 0 8px rgba(255,60,120,0.2); }
        .status-dot.refunded { background: #60a5fa; box-shadow: 0 0 8px rgba(96,165,250,0.2); }

        .debtor-row {
          display: flex; align-items: center; padding: 10px 0;
          border-bottom: 1px solid rgba(255,255,255,0.03);
          transition: all 0.2s;
        }
        .debtor-row:hover { background: rgba(255,60,120,0.02); }
        .debtor-row:last-child { border-bottom: none; }

        /* ── Person dropdown ── */
        .person-dropdown {
          max-height: 220px;
          overflow-y: auto;
          background: rgba(10,14,24,0.95);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(0,212,255,0.06);
          border-radius: 12px;
          padding: 6px;
          z-index: 60;
          box-shadow: 0 16px 48px rgba(0,0,0,0.6);
          margin-top: 8px;
        }
        .person-dropdown::-webkit-scrollbar {
          width: 4px;
        }
        .person-dropdown::-webkit-scrollbar-track {
          background: transparent;
        }
        .person-dropdown::-webkit-scrollbar-thumb {
          background: rgba(0,212,255,0.2);
          border-radius: 2px;
        }
        .person-item {
          background: rgba(10,14,24,0.4);
          border: 1px solid rgba(0,212,255,0.04);
          border-radius: 10px;
          padding: 10px 14px;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .person-item:hover {
          background: rgba(0,212,255,0.04);
          border-color: rgba(0,212,255,0.1);
          transform: translateX(4px);
        }
        .person-item.selected {
          background: rgba(0,212,255,0.06);
          border-color: rgba(0,212,255,0.15);
          box-shadow: 0 0 30px rgba(0,212,255,0.03);
        }
        .person-avatar-sm {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 12px;
          flex-shrink: 0;
          background: linear-gradient(135deg, rgba(0,212,255,0.1), rgba(167,139,250,0.1));
          border: 1px solid rgba(0,212,255,0.08);
          color: #00d4ff;
        }
        .person-search-input {
          background: rgba(10,14,24,0.4);
          border: 1px solid rgba(0,212,255,0.06);
          border-radius: 10px;
          transition: all 0.3s ease;
          color: #e8f0ff;
          font-size: 13px;
          font-family: inherit;
          outline: none;
          width: 100%;
          padding: 8px 12px 8px 36px;
        }
        .person-search-input:focus {
          border-color: rgba(0,212,255,0.15);
          box-shadow: 0 0 20px rgba(0,212,255,0.03);
        }
        .person-search-input::placeholder {
          color: #3a4a60;
        }

        /* ── Method buttons ── */
        .method-btn {
          padding: 10px 16px;
          border-radius: 12px;
          border: 1px solid rgba(255,255,255,0.04);
          background: rgba(255,255,255,0.02);
          color: #8892b0;
          cursor: pointer;
          transition: all 0.3s ease;
          font-family: inherit;
          font-size: 13px;
          display: flex;
          align-items: center;
          gap: 8px;
          flex: 1;
          justify-content: center;
        }
        .method-btn:hover {
          background: rgba(255,255,255,0.04);
          border-color: rgba(255,255,255,0.08);
        }
        .method-btn.active {
          background: rgba(0,212,255,0.06);
          border-color: rgba(0,212,255,0.15);
          color: #00d4ff;
          box-shadow: 0 0 30px rgba(0,212,255,0.03);
        }

        @media (max-width: 768px) {
          .form-row { grid-template-columns: 1fr; }
          .modal-box { padding: 18px 20px; margin: 10px; }
          .stat-box { padding: 12px 14px; gap: 10px; }
          .stat-val { font-size: 18px; }
          .search-input { max-width: 100%; }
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

      {/* ── HEADER ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 fade-in" style={{ position: 'relative', zIndex: 1 }}>
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <span className="text-cyan-400 font-mono text-xl animate-pulse">&gt;</span>
            To'lovlar
            <span className="text-cyan-400 font-mono text-lg animate-pulse">_</span>
          </h1>
          <p className="text-sm text-gray-400">Moliyaviy operatsiyalar boshqaruvi</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => { setShowDebtors(!showDebtors); if (!showDebtors) loadDebtors(); }}
            className="px-4 py-2 bg-gray-800/30 border border-gray-700/30 rounded-xl hover:border-red-500/30 transition-all text-gray-300 hover:text-white text-sm flex items-center gap-2"
          >
            <span>⚠️</span>
            {showDebtors ? '📋 To\'lovlar' : '📊 Qarzdorlar'}
            {debtors.length > 0 && (
              <span className="bg-red-500/20 text-red-400 text-xs px-2 py-0.5 rounded-full">{debtors.length}</span>
            )}
          </button>
          <button className="add-btn" onClick={openCreate}>
            <PlusIcon className="w-4 h-4" />
            Yangi
          </button>
        </div>
      </div>

      {/* ── STATS ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5 fade-in" style={{ animationDelay: '0.05s', position: 'relative', zIndex: 1 }}>
        {[
          { label: 'Daromad', val: stats?.totalIncome || 0, icon: '📈', text: '#00ff88' },
          { label: 'Xarajat', val: stats?.totalExpense || 0, icon: '📉', text: '#ff3c78' },
          { label: 'Sof balans', val: stats?.netBalance || 0, icon: '⚖️', text: (stats?.netBalance || 0) >= 0 ? '#00ff88' : '#ff3c78' },
          { label: 'Tasdiqlangan', val: stats?.confirmedCount || 0, icon: '✅', text: '#00d4ff' },
        ].map((s, i) => (
          <div key={i} className="stat-box fade-in" style={{ animationDelay: `${0.05 + i * 0.05}s` }}>
            <div className="stat-icon" style={{ borderColor: `${s.text}33`, color: s.text }}>
              {s.icon}
            </div>
            <div>
              <div className="stat-val" style={{ color: s.text }}>
                <AnimatedCounter value={s.val} duration={1200 + i * 200} />
              </div>
              <div className="stat-lbl">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── DEBTORS ── */}
      {showDebtors && (
        <div className="cyber-card mb-4 border-red-500/10 fade-in" style={{ animationDelay: '0.08s', position: 'relative', zIndex: 1 }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-red-400 flex items-center gap-2">
              <ExclamationTriangleIcon className="w-5 h-5" />
              Qarzdor talabalar
              <span className="text-sm text-gray-500 font-normal">({debtors.length} ta)</span>
            </h2>
            <button onClick={loadDebtors} className="text-gray-400 hover:text-white text-sm transition">🔄 Yangilash</button>
          </div>
          {debtors.length === 0 ? (
            <div className="text-center py-6 text-gray-500">🎉 Barcha talabalar to'lovlarni to'lagan</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b border-gray-800/30">
                    <th className="pb-2 pr-4">Talaba</th>
                    <th className="pb-2 pr-4">Guruh</th>
                    <th className="pb-2 pr-4">Kurs narxi</th>
                    <th className="pb-2 pr-4">To'langan</th>
                    <th className="pb-2 text-right">Qarzdorlik</th>
                  </tr>
                </thead>
                <tbody>
                  {debtors.slice(0, 10).map((d) => (
                    <tr key={d.id} className="debtor-row">
                      <td className="py-2 pr-4">
                        <div className="flex items-center gap-2">
                          <div className="avatar avatar-sm">{d.firstName?.[0]}{d.lastName?.[0]}</div>
                          <span className="text-gray-300">{d.firstName} {d.lastName}</span>
                        </div>
                      </td>
                      <td className="py-2 pr-4 text-gray-400">{d.group}</td>
                      <td className="py-2 pr-4 text-gray-400">{d.coursePrice.toLocaleString()} so'm</td>
                      <td className="py-2 pr-4 text-green-400">{d.totalPaid.toLocaleString()} so'm</td>
                      <td className="py-2 text-right">
                        <span className="text-red-400 font-bold text-lg">{d.debt.toLocaleString()} so'm</span>
                        <div className="w-full h-1 bg-gray-800 rounded-full mt-1 overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-red-500 to-orange-500 rounded-full" style={{
                            width: `${Math.min((d.debt / d.coursePrice) * 100, 100)}%`
                          }} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── TABS + SEARCH ── */}
      <div className="flex flex-wrap items-center gap-3 mb-4 fade-in" style={{ animationDelay: '0.1s', position: 'relative', zIndex: 1 }}>
        <div className="flex gap-0.5 bg-gray-900/30 p-0.5 rounded-xl border border-gray-800/20">
          {TABS.map(t => (
            <button
              key={t.key}
              className={`tab-btn ${tab === t.key ? 'active' : ''}`}
              onClick={() => { setTab(t.key); setSearch(''); }}
              style={tab === t.key ? { color: t.color } : {}}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>
        <input
          className="search-input ml-auto"
          placeholder="Qidirish..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* ── TABLE ── */}
      <div className="table-wrap fade-in" style={{ animationDelay: '0.15s', position: 'relative', zIndex: 1 }}>
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-2 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin shadow-[0_0_20px_rgba(0,245,255,0.05)]" />
          </div>
        ) : payments.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon float">📭</div>
            <div className="empty-title">To'lovlar yo'q</div>
            <div className="empty-desc">Yangi to'lov qo'shish uchun tugmani bosing</div>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>{tab === 'STUDENT_INCOME' ? 'Talaba' : tab === 'TEACHER_EXPENSE' ? "O'qituvchi" : 'Tavsif'}</th>
                <th>Miqdor</th>
                <th>Usul</th>
                <th>Sana</th>
                <th>Holat</th>
                <th style={{ textAlign: 'right' }}>Amallar</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p, i) => (
                <tr
                  key={p.id}
                  className="fade-in pay-row-3d"
                  style={{ animationDelay: `${0.2 + i * 0.02}s` }}
                  onMouseEnter={() => setHoveredCard(p.id)}
                  onMouseLeave={() => setHoveredCard(null)}
                >
                  <td>
                    <div className="flex items-center gap-2.5">
                      <div
                        className="avatar"
                        style={{
                          transform: hoveredCard === p.id ? 'scale(1.1) rotate(-5deg)' : 'scale(1)',
                          transition: 'transform 0.3s ease',
                        }}
                      >
                        {personName(p)[0] || '?'}
                      </div>
                      <div>
                        <span className="text-gray-300 text-sm">{personName(p)}</span>
                        {p.type === 'STUDENT_INCOME' && p.student?.isFrozen && (
                          <span className="ml-2 text-xs text-blue-400 animate-pulse">❄️ Muzlatilgan</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className={`font-semibold ${getTypeColor(p.type)}`}>
                    {getTypeSign(p.type)}{p.amount.toLocaleString()} so'm
                  </td>
                  <td>
                    <span className={`text-xs px-2.5 py-0.5 rounded-full border ${
                      p.method === 'CASH' ? 'border-emerald-500/10 text-emerald-400/70' :
                      p.method === 'CARD' ? 'border-cyan-500/10 text-cyan-400/70' :
                      'border-purple-500/10 text-purple-400/70'
                    }`}>
                      {METHOD_LABELS[p.method] || p.method}
                    </span>
                  </td>
                  <td className="text-sm text-gray-500 font-mono">
                    {new Date(p.paymentDate).toLocaleDateString('uz-UZ')}
                  </td>
                  <td>
                    <span className="flex items-center">
                      <span className={`status-dot ${p.status.toLowerCase()}`} />
                      {getStatusBadge(p.status)}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center justify-end gap-1.5 flex-wrap">
                      {/* PENDING to'lovlar uchun */}
                      {p.status === 'PENDING' && (
                        <>
                          <button
                            className="action-btn confirm"
                            onClick={() => { setTarget(p); setModal('confirm'); }}
                            title="Tasdiqlash"
                          >
                            <CheckIcon className="w-4 h-4" />
                          </button>
                          <button
                            className="action-btn reject"
                            onClick={() => { setTarget(p); setModal('reject'); }}
                            title="Rad etish"
                          >
                            <XMarkIcon className="w-4 h-4" />
                          </button>
                          <button
                            className="action-btn edit"
                            onClick={() => openEdit(p)}
                            title="Tahrirlash"
                          >
                            <PencilIcon className="w-4 h-4" />
                          </button>
                          <button
                            className="action-btn delete"
                            onClick={() => handleDelete(p.id)}
                            title="O'chirish"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </>
                      )}

                      {/* CONFIRMED to'lovlar uchun */}
                      {p.status === 'CONFIRMED' && (
                        <>
                          <button
                            className="action-btn refund"
                            onClick={() => { setTarget(p); setModal('refund'); }}
                            title="To'lovni qaytarish"
                          >
                            <CurrencyDollarIcon className="w-4 h-4" />
                          </button>
                          <span className="text-xs text-green-400/60 px-2">✅ Tasdiqlangan</span>
                        </>
                      )}

                      {/* REJECTED to'lovlar uchun */}
                      {p.status === 'REJECTED' && (
                        <span className="text-xs text-red-400/60 px-2">❌ Rad etilgan</span>
                      )}

                      {/* REFUNDED to'lovlar uchun */}
                      {p.status === 'REFUNDED' && (
                        <span className="text-xs text-blue-400/60 px-2">🔄 Qaytarilgan</span>
                      )}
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
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && closeModal()}>
          <div className="modal-box">
            <div className="modal-title">{modal === 'create' ? '➕ Yangi to\'lov' : '✏️ Tahrirlash'}</div>
            <div className="modal-sub" style={{ color: currentTab?.color }}>
              {tab === 'STUDENT_INCOME' ? 'Talaba to\'lovi' :
                tab === 'TEACHER_EXPENSE' ? "O'qituvchi to'lovi" :
                  'Boshqa to\'lov'}
            </div>
            <form onSubmit={handleSave}>
              {/* ── PERSON SELECT ── */}
              {(tab === 'STUDENT_INCOME' || tab === 'TEACHER_EXPENSE') && (
                <div className="form-group">
                  <label className="form-label">
                    <UserIcon className="w-4 h-4 inline mr-1.5" />
                    {tab === 'STUDENT_INCOME' ? 'Talaba' : "O'qituvchi"} <span className="text-red-400">*</span>
                  </label>
                  <div>
                    <div className="relative">
                      <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <input
                        className="person-search-input"
                        placeholder={currentTab?.placeholder || 'Qidirish...'}
                        value={personSearch}
                        onChange={(e) => {
                          setPersonSearch(e.target.value);
                          setShowDropdown(true);
                          if (!e.target.value) {
                            setSelectedPerson(null);
                            if (tab === 'STUDENT_INCOME') {
                              setForm(f => ({ ...f, studentId: '' }));
                            } else {
                              setForm(f => ({ ...f, teacherId: '' }));
                            }
                          }
                        }}
                        onFocus={() => setShowDropdown(true)}
                        autoFocus={modal === 'create'}
                      />
                      {selectedPerson && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPerson(null);
                            setPersonSearch('');
                            if (tab === 'STUDENT_INCOME') {
                              setForm(f => ({ ...f, studentId: '' }));
                            } else {
                              setForm(f => ({ ...f, teacherId: '' }));
                            }
                            setShowDropdown(true);
                          }}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-red-400 transition-colors"
                        >
                          <XMarkIcon className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    {/* ── DROPDOWN ── */}
                    <div className="person-dropdown">
                      {filteredPeople.length === 0 ? (
                        <div className="text-center py-6 text-gray-500 text-sm">
                          {personSearch ? `"${personSearch}" bo'yicha natija yo'q` :
                            tab === 'STUDENT_INCOME' ? 'Talabalar mavjud emas' : "O'qituvchilar mavjud emas"}
                        </div>
                      ) : (
                        filteredPeople.map((person) => (
                          <div
                            key={person.id}
                            className={`person-item ${selectedPerson?.id === person.id ? 'selected' : ''}`}
                            onClick={() => selectPerson(person)}
                          >
                            <div className="person-avatar-sm">
                              {person.firstName?.[0]}{person.lastName?.[0]}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-medium text-gray-200">
                                {person.firstName} {person.lastName}
                              </div>
                              <div className="text-xs text-gray-500 font-mono">{person.phone}</div>
                              {tab === 'STUDENT_INCOME' && person.group?.name && (
                                <div className="text-xs text-cyan-500/60">
                                  {person.group.name}
                                </div>
                              )}
                              {tab === 'TEACHER_EXPENSE' && person.specialization && (
                                <div className="text-xs text-purple-400/60">
                                  {person.specialization}
                                </div>
                              )}
                            </div>
                            {selectedPerson?.id === person.id && (
                              <CheckIcon className="w-4 h-4 text-cyan-400" />
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Tanlangan person haqida ma'lumot */}
                  {selectedPerson && (
                    <div className="mt-3 p-3 rounded-xl bg-cyan-500/5 border border-cyan-500/15">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/20 flex items-center justify-center text-lg">
                          {tab === 'STUDENT_INCOME' ? '🎓' : '👨‍🏫'}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-white">
                            {selectedPerson.firstName} {selectedPerson.lastName}
                          </div>
                          <div className="text-xs text-gray-400">
                            {selectedPerson.phone}
                            {tab === 'STUDENT_INCOME' && selectedPerson.group?.name && ` • ${selectedPerson.group.name}`}
                            {tab === 'TEACHER_EXPENSE' && selectedPerson.specialization && ` • ${selectedPerson.specialization}`}
                          </div>
                          {tab === 'STUDENT_INCOME' && selectedPerson.group?.course?.price && (
                            <div className="text-xs text-cyan-400 mt-0.5">
                              Kurs narxi: {formatCurrency(selectedPerson.group.course.price)}
                            </div>
                          )}
                          {tab === 'TEACHER_EXPENSE' && selectedPerson.monthlySalary && (
                            <div className="text-xs text-purple-400 mt-0.5">
                              Oylik maosh: {formatCurrency(selectedPerson.monthlySalary)}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {((tab === 'STUDENT_INCOME' && !form.studentId) || (tab === 'TEACHER_EXPENSE' && !form.teacherId)) && modalError && (
                    <div className="text-red-400 text-xs mt-1 flex items-center gap-1">
                      <XMarkIcon className="w-3 h-3" />
                      {tab === 'STUDENT_INCOME' ? 'Talaba' : "O'qituvchi"} tanlang
                    </div>
                  )}
                </div>
              )}

              {/* ── OTHER EXPENSE DESCRIPTION ── */}
              {tab === 'OTHER_EXPENSE' && (
                <div className="form-group">
                  <label className="form-label">
                    <ChatBubbleLeftRightIcon className="w-4 h-4 inline mr-1.5" />
                    Tavsif <span className="text-red-400">*</span>
                  </label>
                  <input
                    className={`form-input ${!form.description && modalError ? 'border-red-500/30' : ''}`}
                    placeholder="Masalan: Ijara, Kanselyariya, Texnika..."
                    value={form.description}
                    onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
                  />
                  {!form.description && modalError && (
                    <div className="text-red-400 text-xs mt-1 flex items-center gap-1">
                      <XMarkIcon className="w-3 h-3" />
                      Tavsif kiriting
                    </div>
                  )}
                </div>
              )}

              {/* ── AMOUNT ── */}
              <div className="form-group">
                <label className="form-label">
                  <CurrencyDollarIcon className="w-4 h-4 inline mr-1.5" />
                  Miqdor <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-mono text-sm">UZS</span>
                  <input
                    className={`form-input pl-14 ${!form.amount && modalError ? 'border-red-500/30' : ''}`}
                    type="number"
                    placeholder="Masalan: 500000"
                    value={form.amount}
                    onChange={(e) => setForm(f => ({ ...f, amount: e.target.value }))}
                    min="0"
                    step="1000"
                  />
                </div>
              </div>

              {/* ── PAYMENT METHOD ── */}
              <div className="form-group">
                <label className="form-label">
                  <CreditCardIcon className="w-4 h-4 inline mr-1.5" />
                  To'lov usuli <span className="text-red-400">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['CASH', 'CARD', 'TRANSFER'].map((method) => (
                    <button
                      key={method}
                      type="button"
                      className={`method-btn ${form.method === method ? 'active' : ''}`}
                      onClick={() => setForm(f => ({ ...f, method }))}
                    >
                      <span>{METHOD_ICONS[method]}</span>
                      {METHOD_LABELS[method]}
                    </button>
                  ))}
                </div>
              </div>

              {/* ── DATE ── */}
              <div className="form-group">
                <label className="form-label">
                  <CalendarIcon className="w-4 h-4 inline mr-1.5" />
                  Sana
                </label>
                <input
                  className="form-input"
                  type="date"
                  value={form.paymentDate}
                  onChange={(e) => setForm(f => ({ ...f, paymentDate: e.target.value }))}
                />
              </div>

              {/* ── COMMENT ── */}
              <div className="form-group">
                <label className="form-label">
                  <ChatBubbleLeftRightIcon className="w-4 h-4 inline mr-1.5" />
                  Izoh
                </label>
                <textarea
                  className="form-input min-h-[60px] resize-y"
                  placeholder="Qo'shimcha ma'lumot..."
                  value={form.comment}
                  onChange={(e) => setForm(f => ({ ...f, comment: e.target.value }))}
                />
              </div>

              {modalError && <div className="error-text">⚠️ {modalError}</div>}
              {success && <div className="success-text">✅ {success}</div>}

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={closeModal}>Bekor</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={saving}>
                  {saving ? '⏳...' : modal === 'create' ? 'Qo\'shish' : 'Saqlash'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── CONFIRM MODAL ── */}
      {modal === 'confirm' && target && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && closeModal()}>
          <div className="modal-box" style={{ maxWidth: 380 }}>
            <div className="text-center">
              <div className="w-14 h-14 mx-auto rounded-full bg-green-500/20 flex items-center justify-center border border-green-500/30 shadow-[0_0_30px_rgba(34,197,94,0.08)]">
                <CheckIcon className="w-7 h-7 text-green-400" />
              </div>
              <div className="modal-title" style={{ color: '#00ff88' }}>To'lovni tasdiqlash</div>
              <div className="modal-sub">
                {target.amount.toLocaleString()} so'm to'lovni tasdiqlaysizmi?
              </div>
              {modalError && <div className="error-text">⚠️ {modalError}</div>}
              {success && <div className="success-text">✅ {success}</div>}
              <div className="modal-actions">
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={closeModal}>Bekor</button>
                <button className="btn btn-success" style={{ flex: 2 }} disabled={saving} onClick={handleConfirm}>
                  {saving ? '⏳...' : 'Tasdiqlash'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── REJECT MODAL ── */}
      {modal === 'reject' && target && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && closeModal()}>
          <div className="modal-box" style={{ maxWidth: 380 }}>
            <div className="text-center">
              <div className="w-14 h-14 mx-auto rounded-full bg-red-500/20 flex items-center justify-center border border-red-500/30 shadow-[0_0_30px_rgba(239,68,68,0.08)]">
                <XMarkIcon className="w-7 h-7 text-red-400" />
              </div>
              <div className="modal-title" style={{ color: '#ff3c78' }}>To'lovni rad etish</div>
              <div className="modal-sub">{target.amount.toLocaleString()} so'm to'lovni rad etasizmi?</div>
              {modalError && <div className="error-text">⚠️ {modalError}</div>}
              {success && <div className="success-text">✅ {success}</div>}
              <div className="modal-actions">
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={closeModal}>Bekor</button>
                <button className="btn btn-danger" style={{ flex: 1 }} disabled={saving} onClick={handleReject}>
                  {saving ? '⏳...' : 'Rad etish'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── REFUND MODAL ── */}
      {modal === 'refund' && target && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && closeModal()}>
          <div className="modal-box" style={{ maxWidth: 380 }}>
            <div className="text-center">
              <div className="w-14 h-14 mx-auto rounded-full bg-yellow-500/20 flex items-center justify-center border border-yellow-500/30 shadow-[0_0_30px_rgba(245,158,11,0.08)]">
                <CurrencyDollarIcon className="w-7 h-7 text-yellow-400" />
              </div>
              <div className="modal-title" style={{ color: '#f59e0b' }}>To'lovni qaytarish</div>
              <div className="modal-sub">{target.amount.toLocaleString()} so'm to'lovni qaytarasizmi?</div>
              {modalError && <div className="error-text">⚠️ {modalError}</div>}
              {success && <div className="success-text">✅ {success}</div>}
              <div className="modal-actions">
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={closeModal}>Bekor</button>
                <button className="btn btn-warning" style={{ flex: 1 }} disabled={saving} onClick={handleRefund}>
                  {saving ? '⏳...' : 'Qaytarish'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── FOOTER ── */}
      <div className="mt-6 pt-4 border-t border-gray-800/30 flex justify-between text-[10px] text-gray-500 font-mono" style={{ position: 'relative', zIndex: 1 }}>
        <span className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse" />
          PAYMENTS: {payments.length} active
        </span>
        <span>
          MEM: 42% • CPU: 18% • NET: 0.8 Gb/s
        </span>
      </div>
    </div>
  );
}