// edu-flow-web/app/dashboard/roles/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/auth.store';

interface Permission {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
}

interface RoleData {
  role: string;
  label: string;
  description: string;
  permissions: Record<string, Permission>;
}

const MODULES = [
  'Dashboard', 'Students', 'Teachers', 'Courses', 'Groups',
  'Payments', 'Attendance', 'Users', 'Roles', 'Tests', 'Reports'
];

const ROLE_COLORS: Record<string, string> = {
  SUPER_ADMIN: '#ff3c78',
  ADMIN: '#ffb84d',
  TEACHER: '#00d4ff',
  ACCOUNTANT: '#00ff88',
  STUDENT: '#a78bfa',
};

const ROLE_ICONS: Record<string, string> = {
  SUPER_ADMIN: '👑',
  ADMIN: '⚙️',
  TEACHER: '👩‍🏫',
  ACCOUNTANT: '💳',
  STUDENT: '👨‍🎓',
};

function getToken() {
  return typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
}

export default function RolesPage() {
  const { user } = useAuthStore();
  const [roles, setRoles] = useState<RoleData[]>([]);
  const [selectedRole, setSelectedRole] = useState<RoleData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editingRole, setEditingRole] = useState<RoleData | null>(null);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  if (user?.role !== 'SUPER_ADMIN' && user?.role !== 'ADMIN') {
    return (
      <div className="min-h-screen bg-[#060b14] p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 opacity-50">🔒</div>
          <div className="text-2xl font-bold text-white mb-2">Ruxsat yo'q</div>
          <div className="text-gray-400">Bu sahifani faqat Super Admin va Admin ko'ra oladi</div>
        </div>
      </div>
    );
  }

  const loadRoles = async () => {
    setLoading(true);
    setError('');
    try {
      const token = getToken();
      const res = await fetch('http://localhost:3000/api/roles', {
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      setRoles(data.data || data || []);
    } catch (err: any) {
      console.error('Error loading roles:', err);
      setError(err?.message || 'Rollarni yuklashda xatolik');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoles();
  }, []);

  const handleEditRole = (role: RoleData) => {
    setEditingRole(JSON.parse(JSON.stringify(role)));
    setEditMode(true);
    setSuccess('');
    setError('');
  };

  const handlePermissionToggle = (module: string, permission: keyof Permission) => {
    if (!editingRole) return;
    setEditingRole({
      ...editingRole,
      permissions: {
        ...editingRole.permissions,
        [module]: {
          ...editingRole.permissions[module],
          [permission]: !editingRole.permissions[module][permission],
        },
      },
    });
  };

  const handleSaveRole = async () => {
    if (!editingRole) return;
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const token = getToken();
      const res = await fetch(`http://localhost:3000/api/roles/${editingRole.role}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          label: editingRole.label,
          description: editingRole.description,
          permissions: editingRole.permissions,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err?.message || 'Xatolik yuz berdi');
      }

      setSuccess('✅ Rol muvaffaqiyatli yangilandi!');
      setTimeout(() => {
        setEditMode(false);
        setEditingRole(null);
        setSuccess('');
        loadRoles();
      }, 1000);
    } catch (err: any) {
      setError(err?.message || 'Xatolik yuz berdi');
    } finally {
      setSaving(false);
    }
  };

  const handleResetRole = async (role: string) => {
    if (!confirm('Rolni default holatiga qaytarishni tasdiqlaysizmi?')) return;

    try {
      const token = getToken();
      const res = await fetch(`http://localhost:3000/api/roles/${role}/reset`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err?.message || 'Xatolik yuz berdi');
      }

      setSuccess('✅ Rol default holatiga qaytarildi!');
      setTimeout(() => {
        setSuccess('');
        loadRoles();
      }, 1000);
    } catch (err: any) {
      setError(err?.message || 'Xatolik yuz berdi');
    }
  };

  const handleCancelEdit = () => {
    setEditMode(false);
    setEditingRole(null);
    setError('');
    setSuccess('');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#060b14] p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-3 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin mx-auto" />
          <p className="text-gray-400 mt-3">Yuklanmoqda...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#060b14] p-6 overflow-x-hidden">
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes particleFloat { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(20px,-20px) scale(1.2)} }
        @keyframes scanLine { 0%{top:-2px} 100%{top:100%} }
        
        .anim { animation: fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) both; }
        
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
        .particle:nth-child(2) { width: 80px; height: 80px; top: 60%; right: 8%; animation-delay: 2s; }
        .particle:nth-child(3) { width: 40px; height: 40px; bottom: 20%; left: 15%; animation-delay: 4s; }
        .particle:nth-child(4) { width: 100px; height: 100px; top: 30%; right: 20%; animation-delay: 1s; }
        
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
        
        .role-card {
          background: rgba(10,14,24,0.6);
          border: 1px solid rgba(0,212,255,0.04);
          border-radius: 18px;
          padding: 24px 20px;
          backdrop-filter: blur(12px);
          cursor: pointer;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
          text-align: center;
          transform-style: preserve-3d;
          perspective: 600px;
        }
        .role-card:hover {
          transform: translateY(-4px) scale(1.02);
          border-color: rgba(0,212,255,0.1);
          box-shadow: 0 8px 30px rgba(0,0,0,0.3);
        }
        .role-card .glow-ring {
          position: absolute; top: -50%; right: -50%; width: 100%; height: 100%;
          border-radius: 50%; background: radial-gradient(circle, var(--ring-color, rgba(0,212,255,0.03)), transparent 70%);
          pointer-events: none; transition: transform 0.6s ease;
        }
        .role-card:hover .glow-ring { transform: scale(1.2); }
        
        .role-icon {
          width: 56px; height: 56px; border-radius: 16px;
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 14px; font-size: 28px;
          border: 2px solid; position: relative; z-index: 1;
          transition: transform 0.3s ease;
        }
        .role-card:hover .role-icon { transform: scale(1.1) rotate(-5deg); }
        
        .role-label {
          font-size: 16px; font-weight: 700; position: relative; z-index: 1;
          margin-bottom: 4px;
        }
        .role-desc {
          font-size: 11.5px; color: #5a6a80; line-height: 1.5; position: relative; z-index: 1;
        }
        .role-modules {
          font-size: 11px; color: #4a5a70; margin-top: 8px; position: relative; z-index: 1;
          font-family: 'JetBrains Mono', monospace;
        }
        
        .table-wrap {
          overflow-x: auto; border-radius: 16px;
          border: 1px solid rgba(0,212,255,0.04);
          background: rgba(10,14,24,0.35); backdrop-filter: blur(12px);
        }
        .table { width: 100%; border-collapse: collapse; min-width: 500px; }
        .table th {
          padding: 12px 16px; text-align: center;
          font-size: 10px; font-weight: 700; color: #4a5a70;
          text-transform: uppercase; letter-spacing: 0.06em;
          border-bottom: 1px solid rgba(255,255,255,0.02);
          background: rgba(10,14,24,0.2);
        }
        .table td {
          padding: 10px 16px; font-size: 13px; color: #8892b0;
          border-bottom: 1px solid rgba(255,255,255,0.015);
          vertical-align: middle;
          text-align: center;
        }
        .table tr:last-child td { border-bottom: none; }
        .table tr:hover td { background: rgba(0,212,255,0.01); }
        .table td:first-child { text-align: left; font-weight: 500; color: #e8f0ff; }
        
        .perm-check {
          display: inline-flex; align-items: center; justify-content: center;
          width: 32px; height: 32px; border-radius: 8px;
          transition: all 0.2s;
          cursor: pointer;
          font-size: 14px;
        }
        .perm-check.true { background: rgba(0,255,136,0.08); color: #00ff88; border: 1px solid rgba(0,255,136,0.1); }
        .perm-check.false { background: rgba(255,255,255,0.02); color: #3a4a60; border: 1px solid rgba(255,255,255,0.04); }
        .perm-check:hover { transform: scale(1.1); }
        
        .back-btn {
          height: 38px; padding: 0 18px; border-radius: 19px;
          border: 1px solid rgba(0,212,255,0.10); background: transparent;
          color: #8892b0; cursor: pointer; font-size: 12.5px; font-weight: 500;
          font-family: inherit; transition: all 0.2s; display: flex; align-items: center; gap: 6px;
        }
        .back-btn:hover { background: rgba(0,212,255,0.06); color: #00d4ff; border-color: rgba(0,212,255,0.2); }
        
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
        .btn-success {
          background: linear-gradient(135deg, #00ff88, #00cc66);
          color: #060b14; box-shadow: 0 2px 12px rgba(0,255,136,0.08);
        }
        .btn-success:hover:not(:disabled) { box-shadow: 0 4px 20px rgba(0,255,136,0.15); transform: translateY(-2px); }
        .btn-warning {
          background: linear-gradient(135deg, #ffb84d, #f59e0b);
          color: #060b14;
        }
        .btn-warning:hover:not(:disabled) { box-shadow: 0 4px 20px rgba(255,184,77,0.15); transform: translateY(-2px); }
        .btn-secondary {
          background: rgba(255,255,255,0.02); color: #8892b0;
          border: 1px solid rgba(255,255,255,0.04);
        }
        .btn-secondary:hover:not(:disabled) { background: rgba(255,255,255,0.04); color: #c8d0e0; }
        
        .error-text {
          padding: 10px 14px; border-radius: 12px;
          background: rgba(255,60,120,0.04); border: 1px solid rgba(255,60,120,0.08);
          color: #ff3c78; font-size: 12.5px;
          display: flex; align-items: center; gap: 6px;
          margin-bottom: 14px;
        }
        .success-text {
          padding: 10px 14px; border-radius: 12px;
          background: rgba(0,255,136,0.04); border: 1px solid rgba(0,255,136,0.08);
          color: #00ff88; font-size: 12.5px;
          display: flex; align-items: center; gap: 6px;
          margin-bottom: 14px;
        }
        
        @media (max-width: 768px) {
          .role-card { padding: 16px; }
          .role-icon { width: 44px; height: 44px; font-size: 22px; }
          .table-wrap { border-radius: 12px; }
          .table th, .table td { padding: 8px 10px; font-size: 11px; }
          .perm-check { width: 26px; height: 26px; font-size: 12px; }
        }
      `}</style>

      <div className="particle-container">
        <div className="particle" />
        <div className="particle" />
        <div className="particle" />
        <div className="particle" />
      </div>

      <div className="scan-line" />

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 anim" style={{ position: 'relative', zIndex: 1 }}>
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <span className="text-cyan-400 font-mono text-xl animate-pulse">&gt;</span>
            Ruxsatlar
            <span className="text-cyan-400 font-mono text-lg animate-pulse">_</span>
          </h1>
          <p className="text-sm text-gray-400">Har bir rol uchun mavjud imkoniyatlarni boshqarish</p>
        </div>
        {selectedRole && !editMode && (
          <button className="back-btn" onClick={() => setSelectedRole(null)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Barcha rollar
          </button>
        )}
        {editMode && (
          <button className="back-btn" onClick={handleCancelEdit}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Ortga
          </button>
        )}
      </div>

      {error && <div className="error-text anim">⚠️ {error}</div>}
      {success && <div className="success-text anim">✅ {success}</div>}

      {editMode && editingRole && (
        <div className="anim" style={{ position: 'relative', zIndex: 1 }}>
          <div className="cyber-card mb-4">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div
                  className="role-icon"
                  style={{
                    borderColor: `${ROLE_COLORS[editingRole.role]}40`,
                    background: `${ROLE_COLORS[editingRole.role]}10`,
                    color: ROLE_COLORS[editingRole.role],
                  }}
                >
                  {ROLE_ICONS[editingRole.role] || '🔹'}
                </div>
                <div>
                  <div className="text-xl font-bold text-white">{editingRole.label}</div>
                  <div className="text-sm text-gray-400">{editingRole.description}</div>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  className="btn btn-warning"
                  onClick={() => handleResetRole(editingRole.role)}
                  disabled={saving}
                >
                  🔄 Default
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={handleCancelEdit}
                  disabled={saving}
                >
                  Bekor
                </button>
                <button
                  className="btn btn-success"
                  onClick={handleSaveRole}
                  disabled={saving}
                >
                  {saving ? '⏳...' : '💾 Saqlash'}
                </button>
              </div>
            </div>
          </div>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th style={{ textAlign: 'left' }}>Modul</th>
                  <th>Ko'rish</th>
                  <th>Yaratish</th>
                  <th>Tahrirlash</th>
                  <th>O'chirish</th>
                </tr>
              </thead>
              <tbody>
                {MODULES.map((module) => {
                  const perms = editingRole.permissions[module];
                  return (
                    <tr key={module} className="anim" style={{ animationDelay: `${MODULES.indexOf(module) * 30}ms` }}>
                      <td>{module}</td>
                      {(['view', 'create', 'edit', 'delete'] as Array<keyof Permission>).map((key) => (
                        <td key={key}>
                          <div
                            className={`perm-check ${perms?.[key] ? 'true' : 'false'}`}
                            onClick={() => handlePermissionToggle(module, key)}
                            title={perms?.[key] ? "O'chirish" : "Qo'shish"}
                          >
                            {perms?.[key] ? '✓' : '—'}
                          </div>
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!editMode && !selectedRole && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 anim" style={{ animationDelay: '0.05s', position: 'relative', zIndex: 1 }}>
          {roles.map((role, i) => {
            const color = ROLE_COLORS[role.role] || '#5a6a80';
            const icon = ROLE_ICONS[role.role] || '🔹';
            const moduleCount = Object.keys(role.permissions).length;
            return (
              <div
                key={role.role}
                className="role-card anim"
                style={{ animationDelay: `${0.05 + i * 0.05}s`, '--ring-color': `${color}15` } as any}
                onClick={() => setSelectedRole(role)}
                onMouseEnter={() => setHoveredCard(role.role)}
                onMouseLeave={() => setHoveredCard(null)}
              >
                <div className="glow-ring" />
                <div
                  className="role-icon"
                  style={{
                    borderColor: `${color}40`,
                    background: `${color}10`,
                    color: color,
                    transform: hoveredCard === role.role ? 'scale(1.1) rotate(-5deg)' : 'scale(1)',
                    transition: 'transform 0.3s ease',
                  }}
                >
                  {icon}
                </div>
                <div className="role-label" style={{ color: color }}>
                  {role.label}
                </div>
                <div className="role-desc">{role.description}</div>
                <div className="role-modules">
                  {moduleCount} ta modul
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!editMode && selectedRole && (
        <div className="anim" style={{ position: 'relative', zIndex: 1 }}>
          <div className="cyber-card mb-4">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div
                  className="role-icon"
                  style={{
                    borderColor: `${ROLE_COLORS[selectedRole.role]}40`,
                    background: `${ROLE_COLORS[selectedRole.role]}10`,
                    color: ROLE_COLORS[selectedRole.role],
                  }}
                >
                  {ROLE_ICONS[selectedRole.role] || '🔹'}
                </div>
                <div>
                  <div className="text-xl font-bold text-white">{selectedRole.label}</div>
                  <div className="text-sm text-gray-400">{selectedRole.description}</div>
                </div>
              </div>
              <button
                className="btn btn-primary"
                onClick={() => handleEditRole(selectedRole)}
              >
                ✎ Tahrirlash
              </button>
            </div>
          </div>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th style={{ textAlign: 'left' }}>Modul</th>
                  <th>Ko'rish</th>
                  <th>Yaratish</th>
                  <th>Tahrirlash</th>
                  <th>O'chirish</th>
                </tr>
              </thead>
              <tbody>
                {MODULES.map((module) => {
                  const perms = selectedRole.permissions[module];
                  return (
                    <tr key={module} className="anim" style={{ animationDelay: `${MODULES.indexOf(module) * 30}ms` }}>
                      <td>{module}</td>
                      {(['view', 'create', 'edit', 'delete'] as Array<keyof Permission>).map((key) => (
                        <td key={key}>
                          <div className={`perm-check ${perms?.[key] ? 'true' : 'false'}`}>
                            {perms?.[key] ? '✓' : '—'}
                          </div>
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}