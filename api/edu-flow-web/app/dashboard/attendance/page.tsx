// edu-flow-web/app/dashboard/attendance/page.tsx
'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';
import { useAttendance } from '@/hooks/useAttendance';
import {
  MagnifyingGlassIcon,
  XMarkIcon,
  UserGroupIcon,
  CalendarIcon,
  CheckIcon,
  XMarkIcon as XIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';

interface Group {
  id: string;
  name: string;
  course?: { id: string; name: string };
  students?: any[];
  studentCount: number;
}

// ── Status badge ──
function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; color: string; bg: string; border: string }> = {
    PRESENT: { label: '✅ Keldi', color: '#00ff88', bg: 'rgba(0,255,136,0.08)', border: 'rgba(0,255,136,0.15)' },
    ABSENT: { label: '❌ Kelmadi', color: '#ff3c78', bg: 'rgba(255,60,120,0.08)', border: 'rgba(255,60,120,0.15)' },
    LATE: { label: '⏰ Kech qoldi', color: '#ffb84d', bg: 'rgba(255,184,77,0.08)', border: 'rgba(255,184,77,0.15)' },
    PENDING: { label: '⏳ Kutilmoqda', color: '#5a6a80', bg: 'rgba(255,255,255,0.03)', border: 'rgba(255,255,255,0.05)' },
  };

  const s = map[status] || map.PENDING;

  return (
    <span className="px-3 py-1 rounded-full text-xs font-medium border" style={{
      color: s.color,
      borderColor: s.border,
      background: s.bg,
    }}>
      {s.label}
    </span>
  );
}

// ── Status select ──
function StatusSelect({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
}) {
  const options = [
    { value: 'PRESENT', label: '✅ Keldi', color: '#00ff88' },
    { value: 'ABSENT', label: '❌ Kelmadi', color: '#ff3c78' },
    { value: 'LATE', label: '⏰ Kech qoldi', color: '#ffb84d' },
  ];

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className="px-3 py-1.5 rounded-xl text-sm font-medium border bg-transparent outline-none transition-all focus:border-cyan-500/50 disabled:opacity-50 cursor-pointer"
      style={{
        color: options.find(o => o.value === value)?.color || '#5a6a80',
        borderColor: `${options.find(o => o.value === value)?.color || '#5a6a80'}30`,
      }}
    >
      {options.map(o => (
        <option key={o.value} value={o.value} style={{ color: o.color, background: '#0a0f1f' }}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export default function AttendancePage() {
  const { user } = useAuthStore();
  const isTeacher = user?.role === 'TEACHER' || user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN';

  // ── State ──
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loadingGroups, setLoadingGroups] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // ── SEARCH STATE ──
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  // ── Real-time attendance hook ──
  const {
    data: attendance,
    loading: attendanceLoading,
    error: attendanceError,
    saving,
    saveAttendance,
    updateStudentStatus,
  } = useAttendance(selectedGroupId, selectedDate);

  // ── Load groups ──
  const loadGroups = useCallback(async () => {
    setLoadingGroups(true);
    setError(null);

    try {
      let url = '/attendance/groups/my';
      
      if (user?.role === 'STUDENT') {
        url = '/groups?limit=100';
      } else if (user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN') {
        url = '/groups?limit=100';
      }

      console.log('📡 Loading groups from:', url);
      const res = await api.get(url);
      console.log('📡 Groups response:', res);

      let groupsList: any[] = [];
      
      if (Array.isArray(res)) {
        groupsList = res;
      } else if (res?.data && Array.isArray(res.data)) {
        groupsList = res.data;
      } else if (res?.data?.data && Array.isArray(res.data.data)) {
        groupsList = res.data.data;
      } else {
        groupsList = [];
      }

      console.log('✅ Parsed groups:', groupsList.length);

      const formatted = groupsList.map((g: any) => ({
        id: g.id,
        name: g.name,
        course: g.course || null,
        students: g.students || [],
        studentCount: g.students?.length || 0,
      }));

      setGroups(formatted);

      if (formatted.length > 0 && !selectedGroupId) {
        setSelectedGroupId(formatted[0].id);
      }
    } catch (err: any) {
      console.error('❌ Load groups error:', err);
      setError(err?.message || 'Guruhlarni yuklashda xatolik');
      setGroups([]);
    } finally {
      setLoadingGroups(false);
    }
  }, [user, selectedGroupId]);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  // ── Filter groups by search ──
  const filteredGroups = groups.filter((g) => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;
    return (
      g.name.toLowerCase().includes(query) ||
      g.course?.name?.toLowerCase().includes(query) ||
      g.id.toLowerCase().includes(query)
    );
  });

  // ── Handle save ──
  const handleSave = async () => {
    if (!attendance || !selectedGroupId) return;

    const records = attendance.students.map((s: any) => ({
      studentId: s.studentId,
      groupId: selectedGroupId,
      date: selectedDate,
      status: s.status === 'PENDING' ? 'PRESENT' : s.status,
      note: s.note || '',
    }));

    await saveAttendance(records);
  };

  // ── Handle status change ──
  const handleStatusChange = (studentId: string, status: string) => {
    updateStudentStatus(studentId, status as 'PRESENT' | 'ABSENT' | 'LATE');
  };

  // ── Quick actions ──
  const setAllStatus = (status: 'PRESENT' | 'ABSENT' | 'LATE') => {
    if (!attendance || !attendance.students) return;
    for (const s of attendance.students) {
      updateStudentStatus(s.studentId, status);
    }
  };

  // ── Select group ──
  const handleGroupSelect = (groupId: string) => {
    if (selectedGroupId === groupId) return;
    setSelectedGroupId(groupId);
    // Qidiruvni tozalash (ixtiyoriy)
    // setSearchQuery('');
  };

  // ── Clear search ──
  const clearSearch = () => {
    setSearchQuery('');
  };

  // ── Loading state ──
  if (loadingGroups) {
    return (
      <div className="min-h-screen bg-[#060b14] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin shadow-[0_0_20px_rgba(0,245,255,0.05)] mx-auto" />
          <p className="text-gray-400 mt-4 text-sm font-mono animate-pulse">Yuklanmoqda...</p>
        </div>
      </div>
    );
  }

  // ── Error state ──
  if (error) {
    return (
      <div className="min-h-screen bg-[#060b14] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-red-500/10 border border-red-500/20 rounded-2xl p-8 text-center">
          <div className="text-5xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-red-400 mb-2">Xatolik yuz berdi</h2>
          <p className="text-gray-400 text-sm mb-4">{error}</p>
          <button
            onClick={loadGroups}
            className="px-6 py-2 bg-cyan-500/20 text-cyan-400 rounded-xl hover:bg-cyan-500/30 transition"
          >
            Qayta urinish
          </button>
        </div>
      </div>
    );
  }

  // ── No groups ──
  if (groups.length === 0) {
    return (
      <div className="min-h-screen bg-[#060b14] flex items-center justify-center p-6">
        <div className="text-center">
          <div className="text-6xl mb-4">📭</div>
          <h2 className="text-xl font-semibold text-white mb-2">Guruhlar mavjud emas</h2>
          <p className="text-gray-400 text-sm">
            {isTeacher ? 'Sizga biriktirilgan guruhlar yo\'q' : 'Avval guruhlar yarating'}
          </p>
        </div>
      </div>
    );
  }

  const selectedGroup = groups.find(g => g.id === selectedGroupId);
  const filteredCount = filteredGroups.length;

  // ── Render attendance content ──
  const renderAttendanceContent = () => {
    if (attendanceLoading) {
      return (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin" />
        </div>
      );
    }

    if (attendanceError) {
      return (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-red-400 text-sm">
          ⚠️ {attendanceError}
        </div>
      );
    }

    if (!attendance || !attendance.students) {
      return (
        <div className="empty-state">
          <div className="empty-icon float">📭</div>
          <div className="empty-title">Ma'lumotlar mavjud emas</div>
          <div className="empty-desc">Bu guruh uchun davomat ma'lumotlari topilmadi</div>
        </div>
      );
    }

    return (
      <>
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5 anim" style={{ animationDelay: '0.1s' }}>
          {[
            { label: 'Jami', value: attendance.total || 0, color: '#00d4ff', icon: '👨‍🎓' },
            { label: 'Keldi', value: attendance.present || 0, color: '#00ff88', icon: '✅' },
            { label: 'Kelmadi', value: attendance.absent || 0, color: '#ff3c78', icon: '❌' },
            { label: 'Kech qoldi', value: attendance.late || 0, color: '#ffb84d', icon: '⏰' },
          ].map((stat, i) => (
            <div key={i} className="stat-mini anim" style={{ animationDelay: `${0.1 + i * 0.05}s` }}>
              <div className="text-2xl" style={{ color: stat.color }}>{stat.icon}</div>
              <div className="value text-2xl font-bold text-white">{stat.value}</div>
              <div className="text-xs text-gray-500">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        {isTeacher && (
          <div className="flex flex-wrap gap-2 mb-4 anim" style={{ animationDelay: '0.12s' }}>
            <button className="btn-neon btn-success text-sm py-1.5 px-4" onClick={() => setAllStatus('PRESENT')}>
              ✅ Hammasi keldi
            </button>
            <button className="btn-neon btn-danger text-sm py-1.5 px-4" onClick={() => setAllStatus('ABSENT')}>
              ❌ Hammasi kelmadi
            </button>
            <button className="btn-neon btn-warning text-sm py-1.5 px-4" onClick={() => setAllStatus('LATE')}>
              ⏰ Hammasi kech qoldi
            </button>
          </div>
        )}

        {/* Students List */}
        <div className="cyber-card anim" style={{ animationDelay: '0.15s' }}>
          {!attendance.students || attendance.students.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon float">📭</div>
              <div className="empty-title">Talabalar yo'q</div>
              <div className="empty-desc">Bu guruhda talabalar mavjud emas</div>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-800/30">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <UserGroupIcon className="w-4 h-4 text-cyan-400/60" />
                  <span>{attendance.students.length} ta talaba</span>
                </div>
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-green-500/60" />
                    {attendance.present || 0} keldi
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-red-500/60" />
                    {attendance.absent || 0} kelmadi
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-yellow-500/60" />
                    {attendance.late || 0} kech qoldi
                  </span>
                </div>
              </div>

              {attendance.students.map((s: any, i: number) => (
                <div key={s.studentId || i} className="student-row anim" style={{ animationDelay: `${0.15 + i * 0.03}s` }}>
                  <div className="flex items-center gap-3">
                    <div className="text-sm font-medium text-gray-200">
                      {s.firstName} {s.lastName}
                    </div>
                  </div>

                  {isTeacher ? (
                    <StatusSelect
                      value={s.status || 'PENDING'}
                      onChange={(val) => handleStatusChange(s.studentId, val)}
                    />
                  ) : (
                    <StatusBadge status={s.status || 'PENDING'} />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Real-time indicator */}
        <div className="mt-4 flex items-center justify-between text-xs text-gray-500 anim" style={{ animationDelay: '0.2s' }}>
          <div className="save-indicator">
            <span className="dot" />
            Real-time yangilanmoqda
          </div>
          <span>
            {attendance.students?.filter((s: any) => s.status !== 'PENDING').length || 0} / {attendance.total || 0} belgilangan
          </span>
        </div>
      </>
    );
  };

  return (
    <div className="min-h-screen bg-[#060b14] p-6 overflow-x-hidden">
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes slideIn { from{opacity:0;transform:translateX(-10px)} to{opacity:1;transform:translateX(0)} }
        .anim { animation: fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) both; }
        .slide-in { animation: slideIn 0.3s cubic-bezier(0.16,1,0.3,1) both; }
        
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

        /* ── Search Input ── */
        .search-wrap {
          position: relative;
          flex: 1;
          min-width: 200px;
          max-width: 360px;
        }
        .search-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          width: 16px;
          height: 16px;
          color: #5a6a80;
          pointer-events: none;
          transition: color 0.3s;
        }
        .search-wrap.focused .search-icon {
          color: #00d4ff;
        }
        .search-input {
          width: 100%;
          height: 40px;
          padding: 0 16px 0 40px;
          background: rgba(10,14,24,0.5);
          border: 1px solid rgba(0,212,255,0.05);
          border-radius: 14px;
          color: #e8f0ff;
          font-size: 13px;
          outline: none;
          transition: all 0.3s ease;
          font-family: inherit;
        }
        .search-input:focus {
          border-color: rgba(0,212,255,0.15);
          box-shadow: 0 0 30px rgba(0,212,255,0.03);
          background: rgba(10,14,24,0.7);
        }
        .search-input::placeholder {
          color: #3a4a60;
        }
        .search-clear {
          position: absolute;
          right: 10px;
          top: 50%;
          transform: translateY(-50%);
          padding: 4px;
          border-radius: 50%;
          border: none;
          background: transparent;
          color: #5a6a80;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .search-clear:hover {
          color: #ff3c78;
          background: rgba(255,60,120,0.08);
        }
        .search-clear svg {
          width: 14px;
          height: 14px;
        }
        .search-result-count {
          font-size: 11px;
          color: #5a6a80;
          padding: 0 12px;
          white-space: nowrap;
          font-family: 'JetBrains Mono', monospace;
        }
        .search-result-count .highlight {
          color: #00d4ff;
        }

        /* ── Group Chips with animation ── */
        .group-chip {
          padding: 8px 18px;
          border-radius: 14px;
          border: 1px solid rgba(0,212,255,0.06);
          background: rgba(10,14,24,0.5);
          color: #8892b0;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          font-size: 13px;
          font-weight: 500;
          font-family: inherit;
          backdrop-filter: blur(4px);
          white-space: nowrap;
        }
        .group-chip:hover {
          border-color: rgba(0,212,255,0.15);
          color: #e8f0ff;
          transform: translateY(-2px) scale(1.02);
          box-shadow: 0 4px 20px rgba(0,0,0,0.3);
        }
        .group-chip.active {
          border-color: rgba(0,212,255,0.2);
          background: rgba(0,212,255,0.08);
          color: #00d4ff;
          box-shadow: 0 0 40px rgba(0,212,255,0.06);
        }
        .group-chip .count {
          font-size: 10px;
          font-family: 'JetBrains Mono', monospace;
          color: #3a4a60;
          margin-left: 4px;
        }
        .group-chip.active .count {
          color: #00d4ff60;
        }
        .group-chip .highlight-match {
          color: #00d4ff;
          font-weight: 700;
        }
        .group-chip-wrapper {
          animation: slideIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) both;
        }
        
        .no-results {
          padding: 20px 24px;
          text-align: center;
          color: #5a6a80;
          font-size: 13px;
          border: 1px dashed rgba(0,212,255,0.06);
          border-radius: 14px;
          width: 100%;
        }
        .no-results .icon {
          font-size: 28px;
          margin-bottom: 8px;
          opacity: 0.5;
        }
        
        .student-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 16px;
          border-bottom: 1px solid rgba(255,255,255,0.03);
          transition: all 0.2s;
          border-radius: 12px;
          margin: 0 -8px;
        }
        .student-row:hover { background: rgba(0,212,255,0.02); }
        .student-row:last-child { border-bottom: none; }
        
        .stat-mini {
          background: rgba(10,14,24,0.5);
          border: 1px solid rgba(0,212,255,0.04);
          border-radius: 14px;
          padding: 14px 18px;
          text-align: center;
          transition: all 0.3s ease;
        }
        .stat-mini:hover {
          border-color: rgba(0,212,255,0.1);
          transform: translateY(-2px);
        }
        
        .btn-neon {
          padding: 10px 24px;
          border-radius: 14px;
          font-size: 13px;
          font-weight: 600;
          border: none;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        .btn-neon:hover { transform: translateY(-2px); }
        .btn-neon:active { transform: scale(0.97); }
        .btn-neon:disabled { opacity: 0.4; cursor: not-allowed; transform: none !important; }
        
        .btn-success {
          background: linear-gradient(135deg, rgba(0,255,136,0.12), rgba(0,204,102,0.12));
          border: 1px solid rgba(0,255,136,0.08);
          color: #00ff88;
        }
        .btn-success:hover:not(:disabled) {
          border-color: rgba(0,255,136,0.2);
          box-shadow: 0 0 40px rgba(0,255,136,0.05);
        }
        .btn-danger {
          background: linear-gradient(135deg, rgba(255,60,120,0.12), rgba(204,0,80,0.12));
          border: 1px solid rgba(255,60,120,0.08);
          color: #ff3c78;
        }
        .btn-danger:hover:not(:disabled) {
          border-color: rgba(255,60,120,0.2);
          box-shadow: 0 0 40px rgba(255,60,120,0.05);
        }
        .btn-warning {
          background: linear-gradient(135deg, rgba(255,184,77,0.12), rgba(245,158,11,0.12));
          border: 1px solid rgba(255,184,77,0.08);
          color: #ffb84d;
        }
        .btn-warning:hover:not(:disabled) {
          border-color: rgba(255,184,77,0.2);
          box-shadow: 0 0 40px rgba(255,184,77,0.05);
        }
        
        .save-indicator {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          color: #5a6a80;
        }
        .save-indicator .dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #00ff88;
          animation: pulse 1.5s ease-in-out infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
        
        .empty-state { text-align: center; padding: 48px 20px; }
        .empty-icon { font-size: 48px; margin-bottom: 12px; opacity: 0.5; }
        .empty-title { font-size: 16px; font-weight: 600; color: #5a6a80; }
        .empty-desc { font-size: 12.5px; color: #3a4a60; margin-top: 4px; }
        
        .groups-scroll {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          max-height: 120px;
          overflow-y: auto;
          padding: 4px 2px;
          scrollbar-width: thin;
          scrollbar-color: rgba(0,212,255,0.1) transparent;
        }
        .groups-scroll::-webkit-scrollbar {
          width: 3px;
        }
        .groups-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .groups-scroll::-webkit-scrollbar-thumb {
          background: rgba(0,212,255,0.15);
          border-radius: 10px;
        }
        
        @media (max-width: 768px) {
          .group-chip { padding: 6px 12px; font-size: 12px; }
          .student-row { flex-wrap: wrap; gap: 8px; }
          .stat-mini { padding: 10px 14px; }
          .stat-mini .value { font-size: 20px; }
          .search-wrap { max-width: 100%; }
        }
      `}</style>

      {/* ─── HEADER ─── */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 anim">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <span className="text-cyan-400 font-mono text-xl animate-pulse">&gt;</span>
            Davomat
            <span className="text-cyan-400 font-mono text-lg animate-pulse">_</span>
          </h1>
          <p className="text-sm text-gray-400">
            {selectedGroup ? `${selectedGroup.name} - ${selectedGroup.course?.name || 'Kurs'}` : 'Guruh tanlang'}
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative">
            <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-4 py-2 pl-10 bg-gray-800/50 border border-gray-700 rounded-xl text-white text-sm outline-none focus:border-cyan-500/50"
            />
          </div>
          {isTeacher && attendance && attendance.students && attendance.students.length > 0 && (
            <button
              className="btn-neon btn-success"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saqlanmoqda...
                </span>
              ) : (
                <>
                  <CheckIcon className="w-4 h-4" />
                  Saqlash
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* ─── SEARCH + GROUPS ─── */}
      <div className="flex flex-wrap items-center gap-3 mb-5 anim" style={{ animationDelay: '0.05s' }}>
        {/* Search Input */}
        <div className={`search-wrap ${isSearchFocused ? 'focused' : ''}`}>
          <MagnifyingGlassIcon className="search-icon" />
          <input
            className="search-input"
            placeholder="Guruh nomi yoki kurs bo'yicha qidirish..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
          />
          {searchQuery && (
            <button className="search-clear" onClick={clearSearch} title="Tozalash">
              <XMarkIcon />
            </button>
          )}
        </div>

        {/* Result count */}
        <span className="search-result-count">
          <span className="highlight">{filteredCount}</span> / {groups.length}
        </span>

        {/* Refresh button */}
        <button
          onClick={loadGroups}
          className="p-2 rounded-xl border border-gray-800/30 text-gray-500 hover:text-cyan-400 hover:border-cyan-500/20 transition-all duration-300"
          title="Yangilash"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M23 4v6h-6" />
            <path d="M1 20v-6h6" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </svg>
        </button>
      </div>

      {/* ─── GROUPS LIST ─── */}
      <div className="groups-scroll mb-5 anim" style={{ animationDelay: '0.08s' }}>
        {filteredGroups.length === 0 ? (
          <div className="no-results">
            <div className="icon">🔍</div>
            <div>"{searchQuery}" bo'yicha hech qanday guruh topilmadi</div>
          </div>
        ) : (
          filteredGroups.map((g, index) => {
            const isActive = selectedGroupId === g.id;
            // Highlight match
            const nameParts = g.name.split(new RegExp(`(${searchQuery})`, 'gi'));
            
            return (
              <button
                key={g.id}
                className={`group-chip ${isActive ? 'active' : ''} group-chip-wrapper`}
                style={{ animationDelay: `${index * 30}ms` }}
                onClick={() => handleGroupSelect(g.id)}
              >
                {searchQuery ? (
                  nameParts.map((part, i) => (
                    <span
                      key={i}
                      className={
                        part.toLowerCase() === searchQuery.toLowerCase()
                          ? 'highlight-match'
                          : ''
                      }
                    >
                      {part}
                    </span>
                  ))
                ) : (
                  g.name
                )}
                <span className="count">({g.studentCount})</span>
                {isActive && (
                  <span className="ml-1 text-cyan-400">●</span>
                )}
              </button>
            );
          })
        )}
      </div>

      {/* ─── ATTENDANCE CONTENT ─── */}
      {selectedGroup ? renderAttendanceContent() : (
        <div className="text-center py-12 text-gray-500">
          <div className="text-4xl mb-4">👆</div>
          <p>Iltimos, yuqoridan guruh tanlang</p>
        </div>
      )}
    </div>
  );
}