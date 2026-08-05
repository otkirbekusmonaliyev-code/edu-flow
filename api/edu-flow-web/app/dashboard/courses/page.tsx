'use client';

import { useEffect, useState, useRef } from 'react';

interface Course {
  id: string;
  name: string;
  description?: string;
  duration?: number;
  price?: number;
  isActive: boolean;
  _count?: { groups: number };
  createdAt: string;
}

const API = 'http://localhost:3000/api';

function getToken() {
  return typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
}

function cleanPayload(body: any): any {
  const clean: any = {};
  for (const key of Object.keys(body)) {
    const val = body[key];
    if (val !== '' && val !== null && val !== undefined) clean[key] = val;
  }
  return clean;
}

async function apiGet(path: string) {
  const token = getToken();
  const res = await fetch(`${API}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  return json?.data ?? json;
}

async function apiPost(path: string, body: any) {
  const token = getToken();
  const res = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(cleanPayload(body)),
  });
  if (!res.ok) {
    const err = await res.json();
    const msg = err?.message?.message || err?.message || `HTTP ${res.status}`;
    throw new Error(Array.isArray(msg) ? msg.join(', ') : msg);
  }
  const json = await res.json();
  return json?.data ?? json;
}

async function apiPut(path: string, body: any) {
  const token = getToken();
  const res = await fetch(`${API}${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(cleanPayload(body)),
  });
  if (!res.ok) {
    const err = await res.json();
    const msg = err?.message?.message || err?.message || `HTTP ${res.status}`;
    throw new Error(Array.isArray(msg) ? msg.join(', ') : msg);
  }
  const json = await res.json();
  return json?.data ?? json;
}

async function apiDelete(path: string) {
  const token = getToken();
  const res = await fetch(`${API}${path}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });
  if (!res.ok) {
    const err = await res.json();
    const msg = err?.message?.message || err?.message || `HTTP ${res.status}`;
    throw new Error(Array.isArray(msg) ? msg.join(', ') : msg);
  }
  const json = await res.json();
  return json?.data ?? json;
}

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

// ── Price Display ──
function PriceDisplay({ price }: { price: number }) {
  const color = price > 5000000 ? '#00ff88' : price > 2000000 ? '#ffb84d' : '#ff3c78';
  return (
    <span className="price-tag" style={{ color }}>
      {price.toLocaleString()} so'm
    </span>
  );
}

export default function CoursesPage() {
  const [rows, setRows] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  const [modal, setModal] = useState<'create' | 'edit' | 'delete' | null>(null);
  const [target, setTarget] = useState<Course | null>(null);
  const [form, setForm] = useState({
    name: '', description: '', durationMonths: '', price: '',
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [success, setSuccess] = useState('');

  const loadCourses = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '100' });
      if (search) params.set('search', search);
      const data = await apiGet(`/courses?${params}`);
      setRows(Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : []);
    } catch { setRows([]); } finally { setLoading(false); }
  };

  useEffect(() => { loadCourses(); }, []);
  useEffect(() => { const t = setTimeout(() => loadCourses(), 400); return () => clearTimeout(t); }, [search]);

  const close = () => { setModal(null); setTarget(null); setErr(''); setSuccess(''); };

  const openCreate = () => {
    setForm({ name: '', description: '', durationMonths: '', price: '' });
    setErr(''); setSuccess(''); setModal('create');
  };

  const openEdit = (c: Course) => {
    setTarget(c);
    setForm({
      name: c.name || '',
      description: c.description || '',
      durationMonths: c.duration ? String(c.duration) : '',
      price: c.price ? String(c.price) : '',
    });
    setErr(''); setSuccess(''); setModal('edit');
  };

  const openDelete = (c: Course) => { setTarget(c); setErr(''); setSuccess(''); setModal('delete'); };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { setErr('Kurs nomi majburiy'); return; }

    setSaving(true); setErr(''); setSuccess('');
    try {
      const payload: any = { name: form.name.trim() };
      if (form.description.trim()) payload.description = form.description.trim();
      if (form.durationMonths && Number(form.durationMonths) > 0) payload.duration = Number(form.durationMonths);
      if (form.price && Number(form.price) >= 0) payload.price = Number(form.price);

      if (modal === 'create') {
        await apiPost('/courses', payload);
        setSuccess('✅ Kurs muvaffaqiyatli qo\'shildi!');
      } else if (modal === 'edit' && target) {
        await apiPut(`/courses/${target.id}`, payload);
        setSuccess('✅ Kurs ma\'lumotlari yangilandi!');
      }
      setTimeout(() => { close(); loadCourses(); }, 800);
    } catch (e: any) { setErr(e?.message || 'Xatolik'); } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!target) return;
    setSaving(true);
    try {
      await apiDelete(`/courses/${target.id}`);
      setSuccess('✅ Kurs o\'chirildi!');
      setTimeout(() => { close(); loadCourses(); }, 800);
    } catch (e: any) {
      setErr(e?.message || "O'chirishda xatolik");
    } finally { setSaving(false); }
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const totalGroups = rows.reduce((sum, c) => sum + (c._count?.groups || 0), 0);
  const totalRevenue = rows.reduce((sum, c) => sum + (c.price || 0), 0);
  const avgPrice = rows.length > 0 ? Math.round(totalRevenue / rows.length) : 0;

  const formatDate = (date: string) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('uz-UZ', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-[#060b14] p-6 overflow-x-hidden">
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes glowPulse { 0%,100%{box-shadow:0 0 8px rgba(255,60,120,0.06)} 50%{box-shadow:0 0 25px rgba(255,60,120,0.12)} }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        @keyframes particleFloat { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(20px,-20px) scale(1.2)} }
        @keyframes scanLine { 0%{top:-2px} 100%{top:100%} }
        @keyframes expandIn { from{opacity:0;max-height:0;transform:scaleY(0.8)} to{opacity:1;max-height:200px;transform:scaleY(1)} }
        
        .anim { animation: fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) both; }
        .float { animation: float 3s ease-in-out infinite; }
        
        .particle-container {
          position: fixed; inset: 0; pointer-events: none; z-index: 0;
          overflow: hidden;
        }
        .particle {
          position: absolute; border-radius: 50%;
          background: radial-gradient(circle, rgba(255,60,120,0.12), transparent 70%);
          animation: particleFloat 8s ease-in-out infinite;
        }
        .particle:nth-child(1) { width: 60px; height: 60px; top: 10%; left: 5%; animation-delay: 0s; }
        .particle:nth-child(2) { width: 80px; height: 80px; top: 60%; right: 8%; animation-delay: 2s; background: radial-gradient(circle, rgba(0,212,255,0.1), transparent 70%); }
        .particle:nth-child(3) { width: 40px; height: 40px; bottom: 20%; left: 15%; animation-delay: 4s; background: radial-gradient(circle, rgba(0,255,136,0.08), transparent 70%); }
        .particle:nth-child(4) { width: 100px; height: 100px; top: 30%; right: 20%; animation-delay: 1s; background: radial-gradient(circle, rgba(167,139,250,0.05), transparent 70%); }
        
        .scan-line {
          position: fixed; left: 0; right: 0; height: 1px;
          background: linear-gradient(90deg, transparent, rgba(255,60,120,0.06), transparent);
          pointer-events: none; z-index: 1;
          animation: scanLine 6s linear infinite;
        }
        
        .cyber-card {
          background: rgba(10,14,24,0.7);
          border: 1px solid rgba(255,60,120,0.05);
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
          height: 1px; background: linear-gradient(90deg, transparent, rgba(255,60,120,0.08), transparent);
        }
        .cyber-card:hover { border-color: rgba(255,60,120,0.12); transform: translateY(-2px); box-shadow: 0 8px 30px rgba(0,0,0,0.3); }
        
        .stat-card {
          background: rgba(10,14,24,0.6);
          border: 1px solid rgba(255,60,120,0.04);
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
          height: 2px; background: linear-gradient(90deg, transparent, var(--stat-color, rgba(255,60,120,0.2)), transparent);
          opacity: 0; transition: opacity 0.3s;
        }
        .stat-card:hover::after { opacity: 1; }
        .stat-card:hover { transform: translateY(-3px) scale(1.02); border-color: rgba(255,60,120,0.1); box-shadow: 0 8px 30px rgba(0,0,0,0.3); }
        
        .stat-icon {
          width: 44px; height: 44px; border-radius: 14px;
          display: flex; align-items: center; justify-content: center;
          font-size: 22px; border: 1px solid; flex-shrink: 0;
          background: rgba(255,60,120,0.03);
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
          background: rgba(10,14,24,0.5); border: 1px solid rgba(255,60,120,0.05);
          border-radius: 18px; color: #e8f0ff; font-size: 13px; outline: none;
          transition: all 0.2s; font-family: inherit;
        }
        .search-input:focus { border-color: rgba(255,60,120,0.15); box-shadow: 0 0 0 3px rgba(255,60,120,0.03); }
        .search-input::placeholder { color: #3a4a60; }
        
        .add-btn {
          height: 40px; padding: 0 22px; border-radius: 18px;
          background: linear-gradient(135deg, #ff3c78, #cc0050);
          color: #fff; border: none; font-size: 13px; font-weight: 700;
          cursor: pointer; display: flex; align-items: center; gap: 8px;
          transition: all 0.25s; font-family: inherit;
          box-shadow: 0 2px 16px rgba(255,60,120,0.15);
        }
        .add-btn:hover { box-shadow: 0 4px 28px rgba(255,60,120,0.3); transform: translateY(-2px); }
        
        .action-btn {
          height: 32px; padding: 0 12px; border-radius: 10px;
          font-size: 11px; font-weight: 600; border: 1px solid;
          cursor: pointer; font-family: inherit; transition: all 0.2s;
          display: inline-flex; align-items: center; gap: 4px; background: transparent;
        }
        .action-btn:hover { transform: scale(1.05); }
        .action-btn.edit { color: #ff3c78; border-color: rgba(255,60,120,0.12); }
        .action-btn.edit:hover { background: rgba(255,60,120,0.06); border-color: rgba(255,60,120,0.3); }
        .action-btn.delete { color: #ff3c78; border-color: rgba(255,60,120,0.12); }
        .action-btn.delete:hover { background: rgba(255,60,120,0.06); border-color: rgba(255,60,120,0.3); }
        .action-btn.expand { color: #00d4ff; border-color: rgba(0,212,255,0.12); }
        .action-btn.expand:hover { background: rgba(0,212,255,0.06); border-color: rgba(0,212,255,0.3); }
        
        .table-wrap {
          overflow-x: auto; border-radius: 16px;
          border: 1px solid rgba(255,60,120,0.04);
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
        .table tr:hover td { background: rgba(255,60,120,0.01); }
        .row-anim { animation: fadeUp 0.4s ease both; }
        
        .course-row-3d {
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          transform-style: preserve-3d;
          perspective: 600px;
        }
        .course-row-3d:hover {
          transform: translateY(-2px) scale(1.01);
          box-shadow: 0 8px 30px rgba(0,0,0,0.3);
        }
        
        .modal-overlay {
          position: fixed; inset: 0; z-index: 50;
          display: flex; align-items: center; justify-content: center;
          padding: 20px; background: rgba(0,0,0,0.85); backdrop-filter: blur(10px);
          animation: fadeIn 0.2s ease;
        }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        .modal-box {
          background: rgba(10,14,24,0.96); border: 1px solid rgba(255,60,120,0.06);
          border-radius: 22px; padding: 28px 32px; max-width: 520px; width: 100%;
          max-height: 90vh; overflow-y: auto; box-shadow: 0 0 80px rgba(0,0,0,0.5);
          position: relative; animation: modalEnter 0.3s cubic-bezier(0.34,1.56,0.64,1);
        }
        @keyframes modalEnter { from{opacity:0;transform:scale(0.95) translateY(10px)} to{opacity:1;transform:scale(1) translateY(0)} }
        .modal-box::before {
          content: ''; position: absolute; top: 0; left: 0; right: 0;
          height: 2px; background: linear-gradient(90deg, #ff3c78, #a78bfa, #00d4ff);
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
        .form-input:focus { border-color: rgba(255,60,120,0.08); box-shadow: 0 0 0 3px rgba(255,60,120,0.02); }
        .form-input::placeholder { color: #3a4a60; }
        .form-textarea {
          width: 100%; min-height: 60px; padding: 10px 14px;
          background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.04);
          border-radius: 12px; color: #c8d0e0; font-size: 13px;
          outline: none; transition: all 0.2s; font-family: inherit; resize: vertical;
        }
        .form-textarea:focus { border-color: rgba(255,60,120,0.08); box-shadow: 0 0 0 3px rgba(255,60,120,0.02); }
        .form-textarea::placeholder { color: #3a4a60; }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        
        .price-tag {
          font-family: 'JetBrains Mono', monospace;
          font-weight: 700;
          font-size: 14px;
        }
        .group-count {
          display: inline-flex; align-items: center; gap: 4px;
          padding: 2px 10px; border-radius: 20px;
          font-size: 11px; font-weight: 600;
          background: rgba(167,139,250,0.06); border: 1px solid rgba(167,139,250,0.12);
          color: #a78bfa;
        }
        
        .desc-expand {
          animation: expandIn 0.3s cubic-bezier(0.16,1,0.3,1) both;
          overflow: hidden;
        }
        
        .badge-cyber {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 2px 12px; border-radius: 20px; font-size: 10.5px; font-weight: 600;
          border: 1px solid; backdrop-filter: blur(4px);
        }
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
          background: linear-gradient(135deg, #ff3c78, #cc0050);
          color: #fff; box-shadow: 0 2px 12px rgba(255,60,120,0.08);
        }
        .btn-primary:hover:not(:disabled) { box-shadow: 0 4px 20px rgba(255,60,120,0.15); transform: translateY(-2px); }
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
          background: linear-gradient(135deg, #ff3c78, #a78bfa);
          font-size: 11px;
          transition: transform 0.3s ease;
        }
        .course-row-3d:hover .avatar { transform: scale(1.05) rotate(-3deg); }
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
        
        .glow-ring {
          position: absolute; top: -50%; right: -50%; width: 100%; height: 100%;
          border-radius: 50%; background: radial-gradient(circle, rgba(255,60,120,0.03), transparent 70%);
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
            <span className="text-pink-400 font-mono text-xl animate-pulse">&gt;</span>
            Kurslar
            <span className="text-pink-400 font-mono text-lg animate-pulse">_</span>
          </h1>
          <p className="text-sm text-gray-400">Barcha kurslar ro'yxati va boshqaruvi</p>
        </div>
        <button className="add-btn" onClick={openCreate}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Kurs qo'shish
        </button>
      </div>

      {/* ── STATS CARDS ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 anim" style={{ animationDelay: '0.05s', position: 'relative', zIndex: 1 }}>
        {[
          { label: 'Jami kurslar', value: rows.length, icon: '📚', color: '#ff3c78', trend: '+10%', trendUp: true },
          { label: 'Guruhlar', value: totalGroups, icon: '👥', color: '#a78bfa', trend: '+6%', trendUp: true },
          { label: 'O\'rtacha narx', value: avgPrice, icon: '💰', color: '#00d4ff', trend: '+4%', trendUp: true },
          { label: 'Jami daromad', value: totalRevenue, icon: '📊', color: '#00ff88', trend: '+12%', trendUp: true },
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
            placeholder="Kurs nomi..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <span className="text-sm text-gray-500 ml-auto">
          Jami: <span className="text-pink-400 font-medium">{rows.length}</span> ta
        </span>
      </div>

      {/* ── TABLE ── */}
      <div className="table-wrap anim" style={{ animationDelay: '0.15s', position: 'relative', zIndex: 1 }}>
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-2 border-pink-500/20 border-t-pink-400 rounded-full animate-spin shadow-[0_0_20px_rgba(255,60,120,0.05)]" />
          </div>
        ) : rows.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon float">📭</div>
            <div className="empty-title">Kurslar yo'q</div>
            <div className="empty-desc">
              {search ? `"${search}" bo'yicha natija yo'q` : 'Yangi kurs qo\'shish uchun tugmani bosing'}
            </div>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Kurs nomi</th>
                <th>Tavsif</th>
                <th>Davomiylik</th>
                <th>Narxi</th>
                <th>Guruhlar</th>
                <th style={{ textAlign: 'right' }}>Amallar</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c, i) => {
                const isExpanded = expandedId === c.id;
                return (
                  <tr
                    key={c.id}
                    className="row-anim course-row-3d"
                    style={{ animationDelay: `${i * 20}ms` }}
                    onMouseEnter={() => setHoveredCard(c.id)}
                    onMouseLeave={() => setHoveredCard(null)}
                  >
                    <td>
                      <div className="flex items-center gap-3">
                        <div
                          className="avatar avatar-md"
                          style={{
                            transform: hoveredCard === c.id ? 'scale(1.1) rotate(-3deg)' : 'scale(1)',
                            transition: 'transform 0.3s ease',
                          }}
                        >
                          {c.name?.[0] || '📚'}
                        </div>
                        <span className="font-medium text-gray-200">{c.name}</span>
                      </div>
                    </td>
                    <td>
                      {c.description ? (
                        <button
                          className="action-btn expand"
                          onClick={() => toggleExpand(c.id)}
                          title={isExpanded ? 'Yopish' : 'Tavsifni ko\'rish'}
                        >
                          <svg
                            width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                            style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s' }}
                          >
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                          {isExpanded ? 'Yopish' : 'Ko\'rish'}
                        </button>
                      ) : (
                        <span className="text-gray-600 text-xs">—</span>
                      )}
                    </td>
                    <td className="text-gray-400">
                      {c.duration ? `${c.duration} oy` : '—'}
                    </td>
                    <td>
                      <PriceDisplay price={c.price || 0} />
                    </td>
                    <td>
                      <span className="group-count">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                          <circle cx="9" cy="7" r="4" />
                        </svg>
                        {c._count?.groups || 0} ta
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1.5">
                        <button className="action-btn edit" onClick={() => openEdit(c)} title="Tahrirlash">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                          </svg>
                        </button>
                        <button className="action-btn delete" onClick={() => openDelete(c)} title="O'chirish">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* ── Expanded Description ── */}
      {expandedId && (
        <div className="cyber-card anim" style={{ animationDelay: '0.2s', marginTop: 4 }}>
          <div className="desc-expand">
            {rows.find(c => c.id === expandedId)?.description && (
              <div className="flex items-start gap-3">
                <div className="w-1 h-full min-h-[40px] rounded-full bg-gradient-to-b from-pink-500 to-purple-500" />
                <div>
                  <div className="text-xs text-pink-400 font-medium uppercase tracking-wider">Tavsif</div>
                  <div className="text-gray-300 text-sm leading-relaxed mt-1">
                    {rows.find(c => c.id === expandedId)?.description}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── CREATE/EDIT MODAL ── */}
      {(modal === 'create' || modal === 'edit') && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && close()}>
          <div className="modal-box">
            <div className="modal-title">
              {modal === 'create' ? '➕ Yangi kurs' : '✏️ Tahrirlash'}
            </div>
            <div className="modal-sub">
              {modal === 'create' ? 'Kurs haqida ma\'lumotlarni kiriting' : "Kurs ma'lumotlarini yangilang"}
            </div>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Kurs nomi <span className="text-red-400">*</span></label>
                <input
                  className="form-input"
                  placeholder="Masalan: Frontend dasturlash"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Tavsif <span className="text-gray-500 text-xs font-normal">(ixtiyoriy)</span></label>
                <textarea
                  className="form-textarea"
                  rows={3}
                  placeholder="Kurs haqida batafsil ma'lumot..."
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Davomiylik <span className="text-gray-500 text-xs font-normal">(oy)</span></label>
                  <input
                    className="form-input"
                    type="number"
                    min="1"
                    max="36"
                    placeholder="6"
                    value={form.durationMonths}
                    onChange={e => setForm(f => ({ ...f, durationMonths: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Narxi <span className="text-gray-500 text-xs font-normal">(so'm)</span></label>
                  <input
                    className="form-input"
                    type="number"
                    min="0"
                    step="10000"
                    placeholder="2 000 000"
                    value={form.price}
                    onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                  />
                </div>
              </div>

              {err && <div className="error-text">⚠️ {err}</div>}
              {success && <div className="success-text">✅ {success}</div>}

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={close}>Bekor</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={saving}>
                  {saving ? '⏳...' : modal === 'create' ? "Qo'shish" : 'Saqlash'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── DELETE MODAL ── */}
      {modal === 'delete' && target && (
        <div className="modal-overlay" onClick={close}>
          <div className="modal-box" style={{ maxWidth: 380 }}>
            <div className="text-center">
              <div className="w-14 h-14 mx-auto rounded-full bg-red-500/20 flex items-center justify-center border border-red-500/30 shadow-[0_0_30px_rgba(239,68,68,0.08)]">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ff3c78" strokeWidth="2.5">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
              </div>
              <div className="modal-title" style={{ color: '#ff3c78' }}>Kursni o'chirish</div>
              <div className="modal-sub">
                <strong className="text-white">{target.name}</strong> kursini o'chirmoqchimisiz?
                {target._count?.groups && (
                  <div className="text-xs text-yellow-400/70 mt-2">
                    ⚠️ {target._count.groups} ta guruh mavjud. O'chirilsa, guruhlar ham o'chadi.
                  </div>
                )}
              </div>
              {err && <div className="error-text">⚠️ {err}</div>}
              {success && <div className="success-text">✅ {success}</div>}
              <div className="modal-actions">
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={close}>Bekor</button>
                <button className="btn btn-danger" style={{ flex: 1 }} onClick={handleDelete} disabled={saving}>
                  {saving ? "⏳..." : "🗑 O'chirish"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}