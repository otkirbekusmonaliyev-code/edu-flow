// edu-flow-web/app/dashboard/settings/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { useRouter } from 'next/navigation';
import {
  UserIcon,
  KeyIcon,
  PencilIcon,
  CheckIcon,
  XMarkIcon,
  EyeIcon,
  EyeSlashIcon,
  ArrowRightOnRectangleIcon,
} from '@heroicons/react/24/outline';

function getToken() {
  return typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
}

export default function SettingsPage() {
  const router = useRouter();
  const { user, logout } = useAuthStore();

  // ── Profile Edit ──
  const [isEditing, setIsEditing] = useState(false);
  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
    email: user?.email || '',
  });
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

  // ── Password Change ──
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: user.phone || '',
        email: user.email || '',
      });
    }
  }, [user]);

  // ── Profile Update ──
  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');
    setProfileLoading(true);

    try {
      const token = getToken();
      const res = await fetch('http://localhost:3000/api/users/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          firstName: profileForm.firstName,
          lastName: profileForm.lastName,
          phone: profileForm.phone,
          email: profileForm.email || null,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err?.message || 'Xatolik yuz berdi');
      }

      const data = await res.json();
      const updatedUser = data.data || data;

      useAuthStore.setState({ user: updatedUser });

      setProfileSuccess('✅ Profil muvaffaqiyatli yangilandi!');
      setIsEditing(false);

      setTimeout(() => setProfileSuccess(''), 3000);
    } catch (err: any) {
      setProfileError(err?.message || 'Xatolik yuz berdi');
    } finally {
      setProfileLoading(false);
    }
  };

  // ── Password Change ──
  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');
    setPasswordLoading(true);

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('Yangi parol va tasdiqlash mos kelmadi');
      setPasswordLoading(false);
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setPasswordError('Parol kamida 6 ta belgidan iborat bo\'lishi kerak');
      setPasswordLoading(false);
      return;
    }

    try {
      const token = getToken();
      const res = await fetch('http://localhost:3000/api/users/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err?.message || 'Xatolik yuz berdi');
      }

      setPasswordSuccess('✅ Parol muvaffaqiyatli o\'zgartirildi!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setShowPasswordForm(false);

      setTimeout(() => setPasswordSuccess(''), 3000);
    } catch (err: any) {
      setPasswordError(err?.message || 'Xatolik yuz berdi');
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/auth/login');
  };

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
        
        .settings-card {
          background: rgba(10,14,24,0.6);
          border: 1px solid rgba(0,212,255,0.04);
          border-radius: 18px;
          padding: 24px 28px;
          backdrop-filter: blur(12px);
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
          transform-style: preserve-3d;
          perspective: 600px;
        }
        .settings-card:hover {
          transform: translateY(-3px) scale(1.01);
          border-color: rgba(0,212,255,0.1);
          box-shadow: 0 8px 30px rgba(0,0,0,0.3);
        }
        .settings-card .glow-ring {
          position: absolute;
          top: -50%;
          right: -50%;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(0,212,255,0.03), transparent 70%);
          pointer-events: none;
          transition: transform 0.6s ease;
        }
        .settings-card:hover .glow-ring {
          transform: scale(1.2);
        }
        
        .card-title {
          font-size: 15px;
          font-weight: 600;
          color: #e8f0ff;
          margin-bottom: 22px;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .card-title .icon {
          font-size: 20px;
        }
        .card-title-bar {
          width: 4px;
          height: 18px;
          border-radius: 2px;
          background: linear-gradient(135deg, #00d4ff, #a78bfa);
          flex-shrink: 0;
        }
        
        .form-input {
          width: 100%;
          height: 42px;
          padding: 0 14px;
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.04);
          border-radius: 12px;
          color: #c8d0e0;
          font-size: 13px;
          outline: none;
          transition: all 0.2s;
          font-family: inherit;
        }
        .form-input:focus {
          border-color: rgba(0,212,255,0.08);
          box-shadow: 0 0 0 3px rgba(0,212,255,0.02);
        }
        .form-input::placeholder {
          color: #3a4a60;
        }
        .form-input:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        
        .form-label {
          display: block;
          font-size: 11.5px;
          font-weight: 600;
          color: #4a5a70;
          margin-bottom: 4px;
          letter-spacing: 0.03em;
        }
        .form-group {
          margin-bottom: 14px;
        }
        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        
        .error-text {
          padding: 8px 12px;
          border-radius: 10px;
          background: rgba(255,60,120,0.04);
          border: 1px solid rgba(255,60,120,0.06);
          color: #ff3c78;
          font-size: 12px;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .success-text {
          padding: 8px 12px;
          border-radius: 10px;
          background: rgba(0,255,136,0.04);
          border: 1px solid rgba(0,255,136,0.06);
          color: #00ff88;
          font-size: 12px;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        
        .btn {
          height: 38px;
          padding: 0 18px;
          border-radius: 12px;
          font-size: 12.5px;
          font-weight: 600;
          border: none;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.2s;
        }
        .btn:disabled {
          opacity: 0.4;
          cursor: not-allowed;
          transform: none !important;
        }
        .btn-primary {
          background: linear-gradient(135deg, #00d4ff, #0099cc);
          color: #060b14;
          box-shadow: 0 2px 12px rgba(0,212,255,0.08);
        }
        .btn-primary:hover:not(:disabled) {
          box-shadow: 0 4px 20px rgba(0,212,255,0.15);
          transform: translateY(-2px);
        }
        .btn-success {
          background: linear-gradient(135deg, #00ff88, #00cc66);
          color: #060b14;
          box-shadow: 0 2px 12px rgba(0,255,136,0.08);
        }
        .btn-success:hover:not(:disabled) {
          box-shadow: 0 4px 20px rgba(0,255,136,0.15);
          transform: translateY(-2px);
        }
        .btn-danger {
          background: linear-gradient(135deg, #ff3c78, #cc0050);
          color: #fff;
        }
        .btn-danger:hover:not(:disabled) {
          box-shadow: 0 4px 20px rgba(255,60,120,0.15);
          transform: translateY(-2px);
        }
        .btn-secondary {
          background: rgba(255,255,255,0.02);
          color: #8892b0;
          border: 1px solid rgba(255,255,255,0.04);
        }
        .btn-secondary:hover:not(:disabled) {
          background: rgba(255,255,255,0.04);
          color: #c8d0e0;
        }
        .btn-ghost {
          background: transparent;
          color: #5a6a80;
          border: 1px solid transparent;
        }
        .btn-ghost:hover:not(:disabled) {
          background: rgba(255,255,255,0.02);
          color: #e8f0ff;
        }
        .btn-sm {
          height: 32px;
          padding: 0 12px;
          font-size: 11.5px;
        }
        
        .pass-wrap {
          position: relative;
        }
        .pass-toggle {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          color: #5a6a80;
          display: flex;
          align-items: center;
          transition: color 0.2s;
          padding: 4px;
        }
        .pass-toggle:hover {
          color: #00d4ff;
        }
        
        .avatar-lg {
          width: 64px;
          height: 64px;
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          font-weight: 700;
          background: linear-gradient(135deg, #00d4ff, #a78bfa);
          color: #fff;
          flex-shrink: 0;
        }
        
        @media (max-width: 768px) {
          .settings-card {
            padding: 16px 18px;
          }
          .form-row {
            grid-template-columns: 1fr;
          }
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

      {/* ─── HEADER ─── */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 anim" style={{ position: 'relative', zIndex: 1 }}>
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <span className="text-cyan-400 font-mono text-xl animate-pulse">&gt;</span>
            Sozlamalar
            <span className="text-cyan-400 font-mono text-lg animate-pulse">_</span>
          </h1>
          <p className="text-sm text-gray-400">Profil va tizim sozlamalari</p>
        </div>
        <button
          onClick={handleLogout}
          className="px-4 py-2 rounded-xl border border-red-500/20 text-red-400 hover:bg-red-500/10 transition-all text-sm flex items-center gap-2"
        >
          <ArrowRightOnRectangleIcon className="w-4 h-4" />
          Chiqish
        </button>
      </div>

      {/* ─── PROFILE CARD ─── */}
      <div className="settings-card anim mb-6" style={{ animationDelay: '0.05s', position: 'relative', zIndex: 1 }}>
        <div className="glow-ring" />
        <div className="card-title">
          <div className="card-title-bar" />
          <span className="icon">👤</span> Profil ma'lumotlari
          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="ml-auto btn btn-ghost btn-sm"
            >
              <PencilIcon className="w-4 h-4" />
              Tahrirlash
            </button>
          )}
        </div>

        {profileError && (
          <div className="error-text mb-4">
            <XMarkIcon className="w-4 h-4" />
            {profileError}
          </div>
        )}
        {profileSuccess && (
          <div className="success-text mb-4">
            <CheckIcon className="w-4 h-4" />
            {profileSuccess}
          </div>
        )}

        <form onSubmit={handleProfileUpdate}>
          <div className="flex items-center gap-4 mb-4">
            <div className="avatar-lg">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            <div>
              <div className="text-lg font-semibold text-white">
                {user?.firstName} {user?.lastName}
              </div>
              <div className="text-sm text-gray-400">{user?.role}</div>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Ism</label>
              <input
                className="form-input"
                placeholder="Ism"
                value={profileForm.firstName}
                onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                disabled={!isEditing}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Familiya</label>
              <input
                className="form-input"
                placeholder="Familiya"
                value={profileForm.lastName}
                onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                disabled={!isEditing}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Telefon</label>
              <input
                className="form-input"
                placeholder="+998901234567"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                disabled={!isEditing}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                className="form-input"
                type="email"
                placeholder="email@example.com"
                value={profileForm.email}
                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                disabled={!isEditing}
              />
            </div>
          </div>

          {isEditing && (
            <div className="flex items-center gap-3 mt-2 pt-4 border-t border-gray-800/30">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setIsEditing(false);
                  setProfileForm({
                    firstName: user?.firstName || '',
                    lastName: user?.lastName || '',
                    phone: user?.phone || '',
                    email: user?.email || '',
                  });
                  setProfileError('');
                  setProfileSuccess('');
                }}
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={profileLoading}
              >
                {profileLoading ? '⏳ Saqlanmoqda...' : '💾 Saqlash'}
              </button>
            </div>
          )}
        </form>
      </div>

      {/* ─── PASSWORD CARD ─── */}
      <div className="settings-card anim" style={{ animationDelay: '0.1s', position: 'relative', zIndex: 1 }}>
        <div className="glow-ring" />
        <div className="card-title">
          <div className="card-title-bar" style={{ background: 'linear-gradient(135deg, #a78bfa, #7c3aed)' }} />
          <span className="icon">🔑</span> Parolni o'zgartirish
          {!showPasswordForm && (
            <button
              onClick={() => setShowPasswordForm(true)}
              className="ml-auto btn btn-ghost btn-sm"
            >
              <KeyIcon className="w-4 h-4" />
              O'zgartirish
            </button>
          )}
        </div>

        {passwordError && (
          <div className="error-text mb-4">
            <XMarkIcon className="w-4 h-4" />
            {passwordError}
          </div>
        )}
        {passwordSuccess && (
          <div className="success-text mb-4">
            <CheckIcon className="w-4 h-4" />
            {passwordSuccess}
          </div>
        )}

        {showPasswordForm ? (
          <form onSubmit={handlePasswordChange}>
            <div className="form-group">
              <label className="form-label">Joriy parol</label>
              <div className="pass-wrap">
                <input
                  className="form-input"
                  type={showCurrentPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  required
                />
                <button
                  type="button"
                  className="pass-toggle"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                >
                  {showCurrentPassword ? (
                    <EyeSlashIcon className="w-4 h-4" />
                  ) : (
                    <EyeIcon className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Yangi parol</label>
                <div className="pass-wrap">
                  <input
                    className="form-input"
                    type={showNewPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    className="pass-toggle"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                  >
                    {showNewPassword ? (
                      <EyeSlashIcon className="w-4 h-4" />
                    ) : (
                      <EyeIcon className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <div className="text-xs text-gray-500 mt-1">Kamida 6 ta belgi</div>
              </div>
              <div className="form-group">
                <label className="form-label">Parolni tasdiqlash</label>
                <input
                  className="form-input"
                  type="password"
                  placeholder="••••••••"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="flex items-center gap-3 mt-2 pt-4 border-t border-gray-800/30">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setShowPasswordForm(false);
                  setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                  setPasswordError('');
                  setPasswordSuccess('');
                }}
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                className="btn btn-success"
                disabled={passwordLoading}
              >
                {passwordLoading ? '⏳...' : '✅ Parolni o\'zgartirish'}
              </button>
            </div>
          </form>
        ) : (
          <div className="text-sm text-gray-500">
            Parolingizni xavfsizlik uchun muntazam yangilab turing.
          </div>
        )}
      </div>

      {/* ─── FOOTER ─── */}
      <div className="mt-6 pt-4 border-t border-gray-800/30 flex justify-between text-[10px] text-gray-500 font-mono" style={{ position: 'relative', zIndex: 1 }}>
        <span className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse" />
          SETTINGS: v2.4.1
        </span>
        <span>
          {new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  );
}