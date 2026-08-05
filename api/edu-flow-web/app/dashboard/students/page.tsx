// edu-flow-web/app/dashboard/students/page.tsx
'use client';

import { useEffect, useState, useRef } from 'react';
import { api } from '@/lib/api';
import { usePermission } from '@/hooks/usePermissions';
import {
  PlusIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  PhoneIcon,
  UserGroupIcon,
  AcademicCapIcon,
  CalendarIcon,
  XMarkIcon,
  CheckIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';

// ── Types ────────────────────────────────────────────────────────────
interface Student {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  parentPhone?: string;
  birthDate?: string;
  groupId?: string;
  group?: { id: string; name: string; course?: { id: string; name: string } };
  note?: string;
  isActive: boolean;
  isFrozen: boolean;
  frozenAt?: string;
  createdAt: string;
}

interface Group {
  id: string;
  name: string;
  courseId?: string;
  course?: { id: string; name: string };
}

interface Course {
  id: string;
  name: string;
}

interface ApiResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  lastPage: number;
}

const PHONE_DIGITS = 9;
const DEFAULT_LIMIT = 12;

// ── 3D Tilt Hook ────────────────────────────────────────────────────
function useTilt(enable: boolean = true) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enable || !ref.current) return;
    const el = ref.current;
    const handleMouseMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      el.style.transform = `perspective(800px) rotateX(${y * -10}deg) rotateY(${x * 10}deg) scale(1.02)`;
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

// ── Animated Counter ───────────────────────────────────────────────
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

function formatDate(date: string) {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('uz-UZ', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getStatusInfo(student: Student) {
  if (student.isFrozen) {
    return { label: "Muzlatilgan", color: '#ffb84d', icon: '❄️', bg: 'rgba(255,184,77,0.08)', border: 'rgba(255,184,77,0.15)' };
  }
  if (student.isActive) {
    return { label: 'Faol', color: '#00ff88', icon: '⚡', bg: 'rgba(0,255,136,0.08)', border: 'rgba(0,255,136,0.15)' };
  }
  return { label: "No faol", color: '#ff3c78', icon: '🚫', bg: 'rgba(255,60,120,0.08)', border: 'rgba(255,60,120,0.15)' };
}

export default function StudentsPage() {
  // ── Auth ──
  const { hasPermission: canView } = usePermission('Students', 'view');
  const { hasPermission: canCreate } = usePermission('Students', 'create');
  const { hasPermission: canEdit } = usePermission('Students', 'edit');
  const { hasPermission: canDelete } = usePermission('Students', 'delete');

  // ── State ──
  const [rows, setRows] = useState<Student[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'frozen' | 'inactive'>('all');

  // ── Reference data ──
  const [groups, setGroups] = useState<Group[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [filteredGroups, setFilteredGroups] = useState<Group[]>([]);

  // ── Modal states ──
  const [modal, setModal] = useState<'create' | 'edit' | 'delete' | 'freeze' | null>(null);
  const [target, setTarget] = useState<Student | null>(null);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  // ── Form state ──
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    phoneDigits: '',
    password: '',
    courseId: '',
    groupId: '',
    birthDate: '',
    parentPhoneDigits: '',
    note: '',
  });

  // ── UI state ──
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const tiltRef = useTilt(true);

  // ── Loaders ────────────────────────────────────────────────────────
  const loadStudents = async (p: number = page, q: string = search, filter: string = filterStatus) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(p),
        limit: String(DEFAULT_LIMIT),
      });
      if (q) params.set('search', q);
      if (filter !== 'all') params.set('status', filter);

      const res = await api.get<ApiResponse<Student>>(`/students?${params}`);
      console.log('📡 Students API response:', res);

      // ✅ To'g'ri parse qilish
      let studentsList: Student[] = [];
      let totalCount = 0;
      let lastPageCount = 1;

      if (Array.isArray(res)) {
        studentsList = res;
        totalCount = res.length;
      } else if (res?.data) {
        if (Array.isArray(res.data)) {
          studentsList = res.data;
        } else if (Array.isArray(res.data.data)) {
          studentsList = res.data.data;
          totalCount = res.data.total || 0;
          lastPageCount = res.data.lastPage || 1;
        } else {
          studentsList = [];
        }
        totalCount = res.total || totalCount;
        lastPageCount = res.lastPage || lastPageCount;
      } else {
        studentsList = [];
      }

      setRows(studentsList);
      setTotal(totalCount);
      setLastPage(lastPageCount);
      console.log('✅ Students loaded:', studentsList.length);
    } catch (err: any) {
      console.error('❌ Error loading students:', err);
      setError(err?.message || 'Ma\'lumotlarni yuklashda xatolik');
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  const loadGroups = async () => {
    try {
      const res = await api.get('/groups?limit=200');
      const list = Array.isArray(res) ? res : res?.data || [];
      setGroups(list);
      setFilteredGroups(list);
    } catch (error) {
      console.error('❌ Error loading groups:', error);
      setGroups([]);
      setFilteredGroups([]);
    }
  };

  const loadCourses = async () => {
    try {
      const res = await api.get('/courses?limit=100');
      const list = Array.isArray(res) ? res : res?.data || [];
      setCourses(list);
    } catch (error) {
      console.error('❌ Error loading courses:', error);
      setCourses([]);
    }
  };

  // ── Effects ──
  useEffect(() => {
    loadGroups();
    loadCourses();
    loadStudents(1, '', 'all');
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadStudents(1, search, filterStatus);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search, filterStatus]);

  // ── Modal helpers ────────────────────────────────────────────────
  const closeModal = () => {
    setModal(null);
    setTarget(null);
    setModalError('');
    setSuccess('');
    setShowPassword(false);
  };

  const openCreate = () => {
    setForm({
      firstName: '',
      lastName: '',
      phoneDigits: '',
      password: '',
      courseId: '',
      groupId: '',
      birthDate: '',
      parentPhoneDigits: '',
      note: '',
    });
    setFilteredGroups(groups);
    setModalError('');
    setSuccess('');
    setModal('create');
  };

  const openEdit = (student: Student) => {
    setTarget(student);
    const phoneNum = (student.phone || '').replace('+998', '').replace(/\D/g, '');
    const parentPhoneNum = (student.parentPhone || '').replace('+998', '').replace(/\D/g, '');
    setForm({
      firstName: student.firstName || '',
      lastName: student.lastName || '',
      phoneDigits: phoneNum,
      password: '',
      courseId: student.group?.course?.id || '',
      groupId: student.groupId || '',
      birthDate: student.birthDate ? student.birthDate.split('T')[0] : '',
      parentPhoneDigits: parentPhoneNum,
      note: student.note || '',
    });
    if (student.group?.course?.id) {
      setFilteredGroups(groups.filter(g => g.courseId === student.group?.course?.id));
    } else {
      setFilteredGroups(groups);
    }
    setModalError('');
    setSuccess('');
    setModal('edit');
  };

  const openDelete = (student: Student) => {
    setTarget(student);
    setModalError('');
    setSuccess('');
    setModal('delete');
  };

  const openFreeze = (student: Student) => {
    setTarget(student);
    setModalError('');
    setSuccess('');
    setModal('freeze');
  };

  // ── Form handlers ────────────────────────────────────────────────
  const handleCourseChange = (courseId: string) => {
    setForm(f => ({ ...f, courseId, groupId: '' }));
    if (courseId) {
      setFilteredGroups(groups.filter(g => g.courseId === courseId));
    } else {
      setFilteredGroups(groups);
    }
  };

  const handlePhoneChange = (digits: string) => {
    const cleaned = digits.replace(/\D/g, '');
    if (cleaned.length <= PHONE_DIGITS) {
      setForm(f => ({ ...f, phoneDigits: cleaned }));
    }
  };

  const handleParentPhoneChange = (digits: string) => {
    const cleaned = digits.replace(/\D/g, '');
    if (cleaned.length <= PHONE_DIGITS) {
      setForm(f => ({ ...f, parentPhoneDigits: cleaned }));
    }
  };

  // ── CRUD Handlers ─────────────────────────────────────────────────
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');
    setSuccess('');

    // Validatsiya
    if (!form.firstName.trim()) {
      setModalError('Ism majburiy');
      return;
    }
    if (!form.lastName.trim()) {
      setModalError('Familiya majburiy');
      return;
    }
    if (modal === 'create') {
      if (form.phoneDigits.length !== PHONE_DIGITS) {
        setModalError(`Telefon raqam to'liq emas — ${PHONE_DIGITS} ta raqam kiriting`);
        return;
      }
      if (!form.password || form.password.length < 6) {
        setModalError('Parol kamida 6 ta belgi bo\'lishi kerak');
        return;
      }
      if (!form.groupId) {
        setModalError('Guruh tanlash majburiy');
        return;
      }
    }

    setSaving(true);
    try {
      const payload: any = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: modal === 'create' ? `+998${form.phoneDigits}` : form.phoneDigits ? `+998${form.phoneDigits}` : undefined,
        groupId: form.groupId,
        parentPhone: form.parentPhoneDigits ? `+998${form.parentPhoneDigits}` : undefined,
        birthDate: form.birthDate || undefined,
        note: form.note?.trim() || undefined,
      };

      if (modal === 'create') {
        payload.password = form.password;
        await api.post('/students', payload);
        setSuccess("✅ Talaba qo'shildi!");
      } else if (modal === 'edit' && target) {
        await api.put(`/students/${target.id}`, payload);
        setSuccess("✅ Talaba yangilandi!");
      }

      setTimeout(() => {
        closeModal();
        loadStudents(page, search, filterStatus);
      }, 800);
    } catch (err: any) {
      console.error('❌ Save error:', err);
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
      await api.delete(`/students/${target.id}`);
      setSuccess("✅ Talaba o'chirildi!");
      setTimeout(() => {
        closeModal();
        loadStudents(page, search, filterStatus);
      }, 800);
    } catch (err: any) {
      console.error('❌ Delete error:', err);
      setModalError(err?.message || "O'chirishda xatolik");
    } finally {
      setSaving(false);
    }
  };

  const handleFreeze = async () => {
    if (!target) return;
    setSaving(true);
    setModalError('');
    setSuccess('');

    try {
      await api.post(`/students/${target.id}/freeze`);
      setSuccess("❄️ Talaba muzlatildi!");
      setTimeout(() => {
        closeModal();
        loadStudents(page, search, filterStatus);
      }, 800);
    } catch (err: any) {
      console.error('❌ Freeze error:', err);
      setModalError(err?.message || 'Xatolik yuz berdi');
    } finally {
      setSaving(false);
    }
  };

  const handleUnfreeze = async (studentId: string) => {
    setSaving(true);
    setModalError('');
    setSuccess('');

    try {
      await api.post(`/students/${studentId}/unfreeze`);
      setSuccess("✅ Talaba muzlatishdan chiqarildi!");
      setTimeout(() => {
        loadStudents(page, search, filterStatus);
      }, 800);
    } catch (err: any) {
      console.error('❌ Unfreeze error:', err);
      setModalError(err?.message || 'Xatolik yuz berdi');
    } finally {
      setSaving(false);
    }
  };

  // ── Counts ──
  const activeCount = rows.filter(s => s.isActive && !s.isFrozen).length;
  const frozenCount = rows.filter(s => s.isFrozen).length;
  const inactiveCount = rows.filter(s => !s.isActive && !s.isFrozen).length;

  // ── Permission check ──
  if (!canView) {
    return (
      <div className="min-h-screen bg-[#060b14] flex items-center justify-center p-6">
        <div className="text-center">
          <div className="text-6xl mb-4 opacity-50">🔒</div>
          <div className="text-2xl font-bold text-white mb-2">Ruxsat yo'q</div>
          <div className="text-gray-400">Sizda talabalarni ko'rish ruxsati mavjud emas</div>
        </div>
      </div>
    );
  }

  // ── Error State ──
  if (error) {
    return (
      <div className="min-h-screen bg-[#060b14] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-red-500/10 border border-red-500/20 rounded-2xl p-8 text-center">
          <div className="text-5xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-red-400 mb-2">Xatolik yuz berdi</h2>
          <p className="text-gray-400 text-sm mb-4">{error}</p>
          <button
            onClick={() => loadStudents(1, search, filterStatus)}
            className="px-6 py-2 bg-cyan-500/20 text-cyan-400 rounded-xl hover:bg-cyan-500/30 transition"
          >
            Qayta urinish
          </button>
        </div>
      </div>
    );
  }

  // ── MAIN UI ──────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#060b14] p-6 overflow-x-hidden">
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes glowPulse { 0%,100%{box-shadow:0 0 8px rgba(0,212,255,0.06)} 50%{box-shadow:0 0 25px rgba(0,212,255,0.12)} }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        @keyframes particleFloat { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(20px,-20px) scale(1.2)} }
        
        .anim { animation: fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) both; }
        .float { animation: float 3s ease-in-out infinite; }
        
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
        .stat-card::after {
          content: ''; position: absolute; bottom: 0; left: 0; right: 0;
          height: 2px; background: linear-gradient(90deg, transparent, var(--stat-color, rgba(0,212,255,0.2)), transparent);
          opacity: 0; transition: opacity 0.3s;
        }
        .stat-card:hover::after { opacity: 1; }
        .stat-card:hover { transform: translateY(-3px) scale(1.02); border-color: rgba(0,212,255,0.1); box-shadow: 0 8px 30px rgba(0,0,0,0.3); }
        
        .stat-icon {
          width: 44px; height: 44px; border-radius: 14px;
          display: flex; align-items: center; justify-content: center;
          font-size: 22px; border: 1px solid; flex-shrink: 0;
          background: rgba(0,212,255,0.03);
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
          background: rgba(10,14,24,0.5); border: 1px solid rgba(0,212,255,0.05);
          border-radius: 18px; color: #e8f0ff; font-size: 13px; outline: none;
          transition: all 0.2s; font-family: inherit;
        }
        .search-input:focus { border-color: rgba(0,212,255,0.15); box-shadow: 0 0 0 3px rgba(0,212,255,0.03); }
        .search-input::placeholder { color: #3a4a60; }
        
        .filter-btn {
          height: 36px; padding: 0 16px; border-radius: 12px;
          font-size: 12px; font-weight: 500; border: 1px solid transparent;
          cursor: pointer; transition: all 0.2s; font-family: inherit;
          background: rgba(255,255,255,0.02); color: #5a6a80;
        }
        .filter-btn:hover { color: #e8f0ff; background: rgba(255,255,255,0.04); }
        .filter-btn.active { color: #fff; background: rgba(0,212,255,0.06); border-color: rgba(0,212,255,0.12); box-shadow: 0 0 20px rgba(0,212,255,0.04); }
        .filter-group {
          display: flex; gap: 4px; padding: 3px;
          background: rgba(10,14,24,0.4); border-radius: 14px;
          border: 1px solid rgba(0,212,255,0.04);
          flex-wrap: wrap;
        }
        
        .add-btn {
          height: 40px; padding: 0 22px; border-radius: 18px;
          background: linear-gradient(135deg, #00d4ff, #0099cc);
          color: #060b14; border: none; font-size: 13px; font-weight: 700;
          cursor: pointer; display: flex; align-items: center; gap: 8px;
          transition: all 0.25s; font-family: inherit;
          box-shadow: 0 2px 16px rgba(0,212,255,0.15);
        }
        .add-btn:hover { box-shadow: 0 4px 28px rgba(0,212,255,0.3); transform: translateY(-2px); }
        
        .action-btn {
          height: 32px; padding: 0 12px; border-radius: 10px;
          font-size: 11px; font-weight: 600; border: 1px solid;
          cursor: pointer; font-family: inherit; transition: all 0.2s;
          display: inline-flex; align-items: center; gap: 4px; background: transparent;
        }
        .action-btn:hover { transform: scale(1.05); }
        .action-btn.edit { color: #00d4ff; border-color: rgba(0,212,255,0.12); }
        .action-btn.edit:hover { background: rgba(0,212,255,0.06); border-color: rgba(0,212,255,0.3); }
        .action-btn.delete { color: #ff3c78; border-color: rgba(255,60,120,0.12); }
        .action-btn.delete:hover { background: rgba(255,60,120,0.06); border-color: rgba(255,60,120,0.3); }
        .action-btn.freeze { color: #ffb84d; border-color: rgba(255,184,77,0.12); }
        .action-btn.freeze:hover { background: rgba(255,184,77,0.06); border-color: rgba(255,184,77,0.3); }
        .action-btn.unfreeze { color: #00ff88; border-color: rgba(0,255,136,0.12); }
        .action-btn.unfreeze:hover { background: rgba(0,255,136,0.06); border-color: rgba(0,255,136,0.3); }
        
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
        .row-anim { animation: fadeUp 0.4s ease both; }
        
        .student-row-3d {
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          transform-style: preserve-3d;
          perspective: 600px;
        }
        .student-row-3d:hover {
          transform: translateY(-2px) scale(1.01);
          box-shadow: 0 8px 30px rgba(0,0,0,0.3);
        }
        
        .phone-wrap {
          display: flex; align-items: center; height: 42px;
          background: rgba(10,14,24,0.5); border: 1px solid rgba(0,212,255,0.05);
          border-radius: 14px; overflow: hidden; transition: all 0.2s;
        }
        .phone-wrap:focus-within { border-color: rgba(0,212,255,0.2); box-shadow: 0 0 0 3px rgba(0,212,255,0.03); }
        .phone-prefix {
          padding: 0 14px; height: 100%; display: flex; align-items: center;
          font-size: 13px; font-weight: 600; color: #00d4ff;
          background: rgba(0,212,255,0.04); border-right: 1px solid rgba(0,212,255,0.05);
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
          border-radius: 22px; padding: 28px 32px; max-width: 520px; width: 100%;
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
        
        .empty-state { text-align: center; padding: 48px 20px; }
        .empty-icon { font-size: 48px; margin-bottom: 12px; opacity: 0.5; }
        .empty-title { font-size: 16px; font-weight: 600; color: #5a6a80; }
        .empty-desc { font-size: 12.5px; color: #3a4a60; margin-top: 4px; }
        
        .avatar {
          border-radius: 12px; display: flex; align-items: center; justify-content: center;
          font-weight: 700; color: #fff; flex-shrink: 0;
          background: linear-gradient(135deg, #00d4ff, #a78bfa);
          font-size: 11px;
          transition: transform 0.3s ease;
        }
        .student-row-3d:hover .avatar { transform: scale(1.05) rotate(-3deg); }
        .avatar-md { width: 34px; height: 34px; font-size: 11px; }
        
        .pagination {
          display: flex; align-items: center; justify-content: space-between;
          padding: 14px 18px; border-top: 1px solid rgba(255,255,255,0.02);
          font-size: 12.5px; color: #5a6a80;
        }
        .pg-btn {
          height: 32px; padding: 0 14px; border-radius: 10px;
          border: 1px solid rgba(255,255,255,0.04); background: transparent;
          color: #8892b0; font-size: 12px; cursor: pointer; transition: all 0.2s;
          font-family: inherit;
        }
        .pg-btn:hover:not(:disabled) { background: rgba(255,255,255,0.02); border-color: rgba(255,255,255,0.08); color: #e8f0ff; }
        .pg-btn:disabled { opacity: 0.3; cursor: not-allowed; }
        
        .status-badge {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 4px 12px; border-radius: 20px;
          font-size: 11px; font-weight: 600;
          border: 1px solid;
        }
        
        @media (max-width: 768px) {
          .form-row { grid-template-columns: 1fr; }
          .modal-box { padding: 18px 20px; margin: 10px; }
          .stat-card { padding: 12px 14px; gap: 10px; }
          .stat-value { font-size: 18px; }
          .filter-group { flex-wrap: wrap; }
        }
      `}</style>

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
            Talabalar
            <span className="text-cyan-400 font-mono text-lg animate-pulse">_</span>
          </h1>
          <p className="text-sm text-gray-400">Barcha talabalar ro'yxati va boshqaruvi</p>
        </div>
        {canCreate && (
          <button className="add-btn" onClick={openCreate}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Talaba qo'shish
          </button>
        )}
      </div>

      {/* ── STATS CARDS ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 anim" style={{ animationDelay: '0.05s', position: 'relative', zIndex: 1 }}>
        {[
          { label: 'Jami talabalar', value: total, icon: '👨‍🎓', color: '#00d4ff', trend: '+12%', trendUp: true },
          { label: 'Faol', value: activeCount, icon: '⚡', color: '#00ff88', trend: '+5%', trendUp: true },
          { label: "Muzlatilgan", value: frozenCount, icon: '❄️', color: '#ffb84d', trend: '-2%', trendUp: false },
          { label: "No faol", value: inactiveCount, icon: '🚫', color: '#ff3c78', trend: '-8%', trendUp: false },
        ].map((s, i) => (
          <div
            key={i}
            className="stat-card anim"
            style={{ animationDelay: `${0.05 + i * 0.05}s`, '--stat-color': s.color } as any}
          >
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
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-group">
          {[
            { key: 'all', label: '🔹 Hamma' },
            { key: 'active', label: '⚡ Faol' },
            { key: 'frozen', label: '❄️ Muzlatilgan' },
            { key: 'inactive', label: '🚫 No faol' },
          ].map((item) => (
            <button
              key={item.key}
              className={`filter-btn ${filterStatus === item.key ? 'active' : ''}`}
              onClick={() => { setFilterStatus(item.key as any); setPage(1); }}
            >
              {item.label}
            </button>
          ))}
        </div>

        <span className="text-sm text-gray-500 ml-auto">
          Jami: <span className="text-cyan-400 font-medium">{total}</span> ta
        </span>
      </div>

      {/* ── TABLE ── */}
      <div className="table-wrap anim" style={{ animationDelay: '0.15s', position: 'relative', zIndex: 1 }}>
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-2 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin shadow-[0_0_20px_rgba(0,245,255,0.05)]" />
          </div>
        ) : rows.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon float">📭</div>
            <div className="empty-title">Talabalar yo'q</div>
            <div className="empty-desc">
              {search ? `"${search}" bo'yicha natija yo'q` : 'Yangi talaba qo\'shish uchun tugmani bosing'}
            </div>
          </div>
        ) : (
          <>
            <table className="table">
              <thead>
                <tr>
                  <th>Talaba</th>
                  <th>Telefon</th>
                  <th>Guruh / Kurs</th>
                  <th>Holat</th>
                  <th>Qo'shilgan</th>
                  <th style={{ textAlign: 'right' }}>Amallar</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((student, i) => {
                  const status = getStatusInfo(student);
                  const isHovered = hoveredCard === student.id;

                  return (
                    <tr
                      key={student.id}
                      className="row-anim student-row-3d"
                      style={{ animationDelay: `${i * 20}ms` }}
                      onMouseEnter={() => setHoveredCard(student.id)}
                      onMouseLeave={() => setHoveredCard(null)}
                    >
                      <td>
                        <div className="flex items-center gap-3">
                          <div
                            className="avatar avatar-md"
                            style={{
                              transform: isHovered ? 'scale(1.1) rotate(-5deg)' : 'scale(1)',
                              transition: 'transform 0.3s ease',
                            }}
                          >
                            {student.firstName?.[0]}{student.lastName?.[0]}
                          </div>
                          <div>
                            <div className="font-medium text-gray-200">
                              {student.firstName} {student.lastName}
                            </div>
                            {student.isFrozen && (
                              <span className="text-xs text-yellow-400/70 flex items-center gap-1 animate-pulse">
                                ❄️ Muzlatilgan
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="text-gray-400 font-mono text-sm">{student.phone || '—'}</td>
                      <td>
                        {student.group ? (
                          <div className="flex flex-col gap-0.5">
                            <span className="text-xs text-cyan-400 font-medium">
                              {student.group.name}
                            </span>
                            {student.group.course && (
                              <span className="text-xs text-gray-500">
                                {student.group.course.name}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-600 text-xs">Guruhsiz</span>
                        )}
                      </td>
                      <td>
                        <span
                          className="status-badge"
                          style={{
                            color: status.color,
                            borderColor: status.border,
                            background: status.bg,
                          }}
                        >
                          <span>{status.icon}</span>
                          {status.label}
                        </span>
                      </td>
                      <td className="text-xs text-gray-500 font-mono">
                        {formatDate(student.createdAt)}
                      </td>
                      <td>
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          {canEdit && (
                            <button className="action-btn edit" onClick={() => openEdit(student)} title="Tahrirlash">
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                              </svg>
                            </button>
                          )}
                          {student.isFrozen ? (
                            <button
                              className="action-btn unfreeze"
                              onClick={() => handleUnfreeze(student.id)}
                              title="Muzlatishdan chiqarish"
                            >
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="20 12 9 12 4 12" />
                                <polyline points="9 17 4 12 9 7" />
                              </svg>
                            </button>
                          ) : (
                            <button
                              className="action-btn freeze"
                              onClick={() => openFreeze(student)}
                              title="Muzlatish"
                            >
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polygon points="10 2 6 10 10 10 6 22 18 14 14 14 18 2 10 2" />
                              </svg>
                            </button>
                          )}
                          {canDelete && (
                            <button className="action-btn delete" onClick={() => openDelete(student)} title="O'chirish">
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                              </svg>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {lastPage > 1 && (
              <div className="pagination">
                <span>
                  {(page - 1) * DEFAULT_LIMIT + 1}–{Math.min(page * DEFAULT_LIMIT, total)} / {total}
                </span>
                <div className="flex gap-2">
                  <button
                    className="pg-btn"
                    disabled={page === 1}
                    onClick={() => { setPage(page - 1); loadStudents(page - 1, search, filterStatus); }}
                  >
                    ←
                  </button>
                  <span className="px-3 py-1 text-sm text-gray-400 font-mono">
                    {page} / {lastPage}
                  </span>
                  <button
                    className="pg-btn"
                    disabled={page === lastPage}
                    onClick={() => { setPage(page + 1); loadStudents(page + 1, search, filterStatus); }}
                  >
                    →
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── CREATE/EDIT MODAL ── */}
      {(modal === 'create' || modal === 'edit') && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && closeModal()}>
          <div className="modal-box">
            <div className="modal-title">
              {modal === 'create' ? '➕ Yangi talaba qo\'shish' : '✏️ Talabani tahrirlash'}
            </div>
            <div className="modal-sub">
              {modal === 'create'
                ? 'Telefon va parol orqali tizimga kirishi mumkin'
                : "Talaba ma'lumotlarini yangilang"}
            </div>

            <form onSubmit={handleSave}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">
                    Ism <span className="text-red-400">*</span>
                  </label>
                  <input
                    className="form-input"
                    placeholder="Sardor"
                    value={form.firstName}
                    onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">
                    Familiya <span className="text-red-400">*</span>
                  </label>
                  <input
                    className="form-input"
                    placeholder="Toshmatov"
                    value={form.lastName}
                    onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Telefon raqam <span className="text-red-400">*</span>
                </label>
                <div className="phone-wrap">
                  <div className="phone-prefix">+998</div>
                  <input
                    className="phone-input"
                    type="tel"
                    inputMode="numeric"
                    placeholder="90 123 45 67"
                    value={form.phoneDigits}
                    onChange={e => handlePhoneChange(e.target.value)}
                    maxLength={PHONE_DIGITS}
                    required={modal === 'create'}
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
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••"
                      value={form.password}
                      onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                      required={modal === 'create'}
                      minLength={6}
                    />
                    <button type="button" className="pass-toggle" onClick={() => setShowPassword(p => !p)}>
                      {showPassword ? (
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
              )}

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">
                    Kurs <span className="text-red-400">*</span>
                  </label>
                  <select
                    className="form-select"
                    value={form.courseId}
                    onChange={e => handleCourseChange(e.target.value)}
                    required
                  >
                    <option value="">Kurs tanlang</option>
                    {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">
                    Guruh <span className="text-red-400">*</span>
                  </label>
                  <select
                    className="form-select"
                    value={form.groupId}
                    onChange={e => setForm(f => ({ ...f, groupId: e.target.value }))}
                    disabled={!form.courseId}
                    required
                  >
                    <option value="">
                      {form.courseId ? 'Guruh tanlang' : 'Avval kurs tanlang'}
                    </option>
                    {filteredGroups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Tug'ilgan sana</label>
                  <input
                    className="form-input"
                    type="date"
                    value={form.birthDate}
                    onChange={e => setForm(f => ({ ...f, birthDate: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Ota-ona telefon</label>
                  <div className="phone-wrap">
                    <div className="phone-prefix">+998</div>
                    <input
                      className="phone-input"
                      type="tel"
                      inputMode="numeric"
                      placeholder="90 123 45 67"
                      value={form.parentPhoneDigits}
                      onChange={e => handleParentPhoneChange(e.target.value)}
                      maxLength={PHONE_DIGITS}
                    />
                    <div className="phone-counter">{form.parentPhoneDigits.length}/{PHONE_DIGITS}</div>
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Izoh <span className="text-gray-500 text-xs font-normal">(ixtiyoriy)</span>
                </label>
                <input
                  className="form-input"
                  placeholder="Qo'shimcha ma'lumot..."
                  value={form.note}
                  onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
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

      {/* ── FREEZE MODAL ── */}
      {modal === 'freeze' && target && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-box" style={{ maxWidth: 380 }}>
            <div className="text-center">
              <div className="w-14 h-14 mx-auto rounded-full bg-yellow-500/20 flex items-center justify-center border border-yellow-500/30 shadow-[0_0_30px_rgba(255,184,77,0.08)]">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ffb84d" strokeWidth="2.5">
                  <polygon points="10 2 6 10 10 10 6 22 18 14 14 14 18 2 10 2" />
                </svg>
              </div>
              <div className="modal-title" style={{ color: '#ffb84d' }}>Talabani muzlatish</div>
              <div className="modal-sub">
                <strong className="text-white">{target.firstName} {target.lastName}</strong> ni muzlatmoqchimisiz?
              </div>
              {modalError && <div className="error-text">⚠️ {modalError}</div>}
              {success && <div className="success-text">✅ {success}</div>}
              <div className="modal-actions">
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={closeModal}>Bekor</button>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleFreeze} disabled={saving}>
                  {saving ? "⏳..." : "❄️ Muzlatish"}
                </button>
              </div>
            </div>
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
              <div className="modal-title" style={{ color: '#ff3c78' }}>Talabani o'chirish</div>
              <div className="modal-sub">
                <strong className="text-white">{target.firstName} {target.lastName}</strong> ni o'chirmoqchimisiz?
              </div>
              {modalError && <div className="error-text">⚠️ {modalError}</div>}
              {success && <div className="success-text">✅ {success}</div>}
              <div className="modal-actions">
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={closeModal}>Bekor qilish</button>
                <button className="btn btn-danger" style={{ flex: 1 }} onClick={handleDelete} disabled={saving}>
                  {saving ? "⏳ O'chirilmoqda..." : "🗑 O'chirish"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}