// edu-flow-web/app/auth/login/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';

const PHONE_PREFIX = '+998';
const PHONE_DIGITS = 9;
const MAX_PASSWORD = 15;
const MIN_PASSWORD = 6;

export default function LoginPage() {
  const router = useRouter();
  const { login, loading, isAuthenticated, user, getToken, checkAuth } = useAuthStore();
  const [phoneDigits, setPhoneDigits] = useState('900000000');
  const [password, setPassword] = useState('admin!!@@');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [checking, setChecking] = useState(true);

  const phone = PHONE_PREFIX + phoneDigits;
  const isPhoneValid = phoneDigits.length === PHONE_DIGITS;

  useEffect(() => {
    setMounted(true);
    const init = async () => {
      const token = getToken();
      console.log('🔑 Login page token:', token ? '✅ Bor' : '❌ Yo\'q');
      
      if (token) {
        const valid = await checkAuth();
        console.log('🔐 Auth valid:', valid);
        if (valid && user) {
          console.log('✅ Already authenticated, redirecting to dashboard');
          router.replace('/dashboard');
          setChecking(false);
          return;
        }
      }
      setChecking(false);
    };
    init();
  }, []);

  useEffect(() => {
    if (!mounted || checking) return;
    
    if (isAuthenticated && user) {
      console.log('✅ Auth changed, redirecting to dashboard');
      router.replace('/dashboard');
    }
  }, [isAuthenticated, user, mounted, checking]);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '');
    if (val.length <= PHONE_DIGITS) setPhoneDigits(val);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isPhoneValid) {
      setError(`Telefon raqam to'liq emas — ${PHONE_DIGITS} ta raqam kiriting`);
      return;
    }
    if (password.length < MIN_PASSWORD) {
      setError(`Parol kamida ${MIN_PASSWORD} ta belgidan iborat bo'lishi kerak`);
      return;
    }

    try {
      console.log('📝 Login attempt:', { phone });
      await login(phone, password);
      console.log('✅ Login success');
      router.push('/dashboard');
    } catch (err: any) {
      console.error('❌ Login error:', err);
      setError(err?.message || "Bunday ma'lumotlar mavjud emas");
    }
  };

  const passwordLevel = password.length === 0 ? 0
    : password.length < MIN_PASSWORD ? 0
      : password.length <= 8 ? 1
        : password.length <= 11 ? 2
          : 3;

  if (!mounted || checking) {
    return (
      <div className="min-h-screen bg-[#060b14] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: '#060b14',
      fontFamily: "'Space Grotesk', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif",
    }}>
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes floatOrb { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(25px,-25px) scale(1.08)} }
        @keyframes glowPulse { 0%,100%{box-shadow:0 0 20px rgba(0,212,255,0.08)} 50%{box-shadow:0 0 36px rgba(0,212,255,0.16)} }
        @keyframes shake { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-5px)} 75%{transform:translateX(5px)} }
        @keyframes scanLine { 0%{top:-2px} 100%{top:100%} }
        .field { margin-bottom: 20px; }
        .label { 
          display: block; 
          font-size: 12px; 
          font-weight: 600; 
          color: #5a6a80; 
          margin-bottom: 6px; 
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }
      `}</style>

      {/* LEFT PANEL */}
      <div style={{
        width: 440, flexShrink: 0,
        background: 'linear-gradient(160deg, rgba(10,18,32,0.98) 0%, rgba(8,14,26,0.98) 60%, rgba(6,12,22,0.98) 100%)',
        borderRight: '1px solid rgba(0,212,255,0.06)',
        display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
        padding: '52px 44px', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: -100, left: -60, width: 380, height: 380, background: 'radial-gradient(circle, rgba(0,212,255,0.08), transparent 70%)', pointerEvents: 'none', animation: 'floatOrb 18s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', bottom: -60, right: -40, width: 280, height: 280, background: 'radial-gradient(circle, rgba(167,139,250,0.06), transparent 70%)', pointerEvents: 'none', animation: 'floatOrb 22s ease-in-out infinite alternate' }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 52 }}>
            <div style={{
              width: 46, height: 46, borderRadius: 14,
              background: 'linear-gradient(135deg, #00d4ff, #a78bfa)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 20px rgba(0,212,255,0.35)', flexShrink: 0,
              animation: 'glowPulse 3s ease-in-out infinite',
            }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
                <path d="M12 3L2 8.5L12 14L22 8.5L12 3Z M6 11V16.5C8.5 18.5 15.5 18.5 18 16.5V11" />
              </svg>
            </div>
            <div>
              <div style={{ fontSize: 21, fontWeight: 700, color: '#e8f0ff', letterSpacing: '-0.02em', fontFamily: "'Space Grotesk', sans-serif" }}>
                EduFlow
              </div>
              <div style={{ fontSize: 10.5, color: '#5a6a80', letterSpacing: '0.08em', textTransform: 'uppercase', marginTop: 2 }}>
                O'quv markazi CRM
              </div>
            </div>
          </div>

          <div style={{ fontSize: 30, fontWeight: 700, color: '#e8f0ff', lineHeight: 1.3, letterSpacing: '-0.02em', marginBottom: 16, fontFamily: "'Space Grotesk', sans-serif" }}>
            O'quv markazini<br />
            <span style={{ color: '#00d4ff' }}>professional</span><br />
            boshqaring
          </div>

          <div style={{ fontSize: 13.5, color: '#8892b0', lineHeight: 1.7, maxWidth: 300 }}>
            Talabalar, o'qituvchilar, kurslar va to'lovlarni yagona tizimda boshqaring.
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[
            { color: '#00d4ff', bg: 'rgba(0,212,255,0.06)', border: 'rgba(0,212,255,0.12)', label: 'Talabalar', sub: "Ro'yxatdan o'tgan talabalar" },
            { color: '#a78bfa', bg: 'rgba(167,139,250,0.06)', border: 'rgba(167,139,250,0.12)', label: 'Kurslar', sub: 'Faol kurslar va guruhlar' },
            { color: '#00ff88', bg: 'rgba(0,255,136,0.06)', border: 'rgba(0,255,136,0.12)', label: "To'lovlar", sub: 'Moliyaviy nazorat va hisobot' },
          ].map((s, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 14, padding: '15px 18px',
              background: s.bg, border: `1px solid ${s.border}`, borderRadius: 16,
            }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: s.bg, border: `1px solid ${s.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: s.color, fontSize: 18, fontWeight: 700 }}>
                {i === 0 ? '§' : i === 1 ? '※' : '₮'}
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#e8f0ff' }}>{s.label}</div>
                <div style={{ fontSize: 11, color: '#5a6a80', marginTop: 2 }}>{s.sub}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ position: 'relative', zIndex: 1, fontSize: 11, color: '#3a4a60' }}>
          © 2026 EduFlow. Barcha huquqlar himoyalangan.
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '40px 24px', background: '#060b14', position: 'relative',
      }}>
        <div style={{ position: 'absolute', left: 0, right: 0, height: 2, background: 'linear-gradient(90deg, transparent, rgba(0,212,255,0.06), transparent)', pointerEvents: 'none', zIndex: 0, animation: 'scanLine 4s linear infinite' }} />
        <div style={{ position: 'absolute', inset: 0, opacity: 0.012, background: 'linear-gradient(rgba(0,212,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.5) 1px, transparent 1px)', backgroundSize: '50px 50px', pointerEvents: 'none' }} />

        <div style={{
          width: '100%', maxWidth: 400, position: 'relative', zIndex: 1,
          animation: 'fadeUp 0.6s cubic-bezier(0.16,1,0.3,1) both',
        }}>
          <div style={{ fontSize: 28, fontWeight: 700, color: '#e8f0ff', letterSpacing: '-0.02em', marginBottom: 6, fontFamily: "'Space Grotesk', sans-serif" }}>
            Tizimga kirish
          </div>
          <div style={{ fontSize: 13.5, color: '#8892b0', marginBottom: 36 }}>
            Hisobingizga kirish uchun ma'lumotlarni kiriting
          </div>

          <form onSubmit={handleLogin}>
            {/* Phone */}
            <div className="field">
              <label className="label">Telefon raqam</label>
              <div style={{
                display: 'flex', alignItems: 'center', height: 50,
                background: 'rgba(10,14,24,0.6)',
                border: `1.5px solid ${phoneDigits.length > 0 && !isPhoneValid ? 'rgba(255,60,120,0.4)' : 'rgba(0,212,255,0.1)'}`,
                borderRadius: 16, overflow: 'hidden', transition: 'border-color 0.2s',
              }}>
                <div style={{
                  padding: '0 16px', height: '100%', display: 'flex', alignItems: 'center',
                  fontSize: 14, fontWeight: 600, color: '#00d4ff',
                  background: 'rgba(0,212,255,0.06)', borderRight: '1px solid rgba(0,212,255,0.08)',
                  whiteSpace: 'nowrap', flexShrink: 0, userSelect: 'none',
                }}>+998</div>
                <input
                  type="tel" inputMode="numeric" placeholder="90 123 45 67"
                  value={phoneDigits} onChange={handlePhoneChange}
                  maxLength={PHONE_DIGITS} autoComplete="tel"
                  style={{
                    flex: 1, height: '100%', padding: '0 16px', background: 'transparent',
                    border: 'none', outline: 'none', color: '#e8f0ff', fontSize: 14.5,
                    letterSpacing: '0.04em', fontFamily: 'inherit',
                  }}
                />
                <div style={{
                  padding: '0 14px', fontSize: 11,
                  color: phoneDigits.length === PHONE_DIGITS ? '#00ff88' : '#5a6a80',
                  whiteSpace: 'nowrap', flexShrink: 0,
                }}>
                  {phoneDigits.length}/{PHONE_DIGITS}
                </div>
              </div>
            </div>

            {/* Password */}
            <div className="field">
              <label className="label">Parol</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5a6a80" strokeWidth="1.8" strokeLinecap="round"
                  style={{ position: 'absolute', left: 16, pointerEvents: 'none' }}>
                  <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <input
                  type={showPassword ? 'text' : 'password'} placeholder="Parolni kiriting"
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  maxLength={MAX_PASSWORD} autoComplete="current-password"
                  style={{
                    width: '100%', height: 50, padding: '0 48px 0 48px',
                    background: 'rgba(10,14,24,0.6)', border: '1.5px solid rgba(0,212,255,0.1)',
                    borderRadius: 16, color: '#e8f0ff', fontSize: 14.5,
                    outline: 'none', fontFamily: 'inherit', transition: 'border-color 0.2s',
                  }}
                  onFocus={e => { e.target.style.borderColor = 'rgba(0,212,255,0.35)'; }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(0,212,255,0.1)'; }}
                />
                <button type="button" onClick={() => setShowPassword(p => !p)} tabIndex={-1}
                  style={{
                    position: 'absolute', right: 14, background: 'none', border: 'none',
                    cursor: 'pointer', color: '#5a6a80', display: 'flex', alignItems: 'center',
                  }}>
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                <span style={{ fontSize: 11, color: '#5a6a80' }}>{MIN_PASSWORD}–{MAX_PASSWORD} ta belgi</span>
                <span style={{
                  fontSize: 11,
                  color: password.length === 0 ? '#5a6a80' : password.length < MIN_PASSWORD ? '#ff3c78' : password.length <= 10 ? '#ffb84d' : '#00ff88',
                }}>{password.length}/{MAX_PASSWORD}</span>
              </div>

              {password.length > 0 && (
                <div style={{ display: 'flex', gap: 5, marginTop: 8 }}>
                  {[...Array(3)].map((_, i) => (
                    <div key={i} style={{
                      flex: 1, height: 3, borderRadius: 2,
                      background: i < passwordLevel
                        ? passwordLevel === 1 ? '#ff3c78' : passwordLevel === 2 ? '#ffb84d' : '#00ff88'
                        : 'rgba(255,255,255,0.05)',
                      transition: 'background 0.3s',
                    }} />
                  ))}
                </div>
              )}
            </div>

            {error && (
              <div style={{
                display: 'flex', alignItems: 'flex-start', gap: 10,
                padding: '14px 18px', borderRadius: 14,
                background: 'rgba(255,60,120,0.06)', border: '1px solid rgba(255,60,120,0.15)',
                color: '#ff3c78', fontSize: 13, lineHeight: 1.5, marginBottom: 20,
                animation: 'shake 0.35s ease',
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0, marginTop: 1 }}>
                  <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit" disabled={loading}
              style={{
                width: '100%', height: 50, borderRadius: 16, border: 'none',
                background: loading ? 'rgba(0,212,255,0.3)' : 'linear-gradient(135deg, #00d4ff, #0099cc)',
                color: '#060b14', fontSize: 15, fontWeight: 700,
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'all 0.25s', fontFamily: 'inherit',
                letterSpacing: '0.02em',
                boxShadow: loading ? 'none' : '0 4px 20px rgba(0,212,255,0.3)',
              }}
            >
              {loading ? 'Kirilmoqda...' : 'Kirish'}
            </button>
          </form>

          <div style={{ height: 1, background: 'rgba(0,212,255,0.06)', margin: '28px 0' }} />

          <div style={{ textAlign: 'center', fontSize: 12.5, color: '#5a6a80' }}>
            Muammo bormi?{' '}
            <a href="tel:+998941093350" style={{ color: '#00d4ff', fontWeight: 600 }}>+998 94 109 33 50</a>
          </div>
        </div>
      </div>
    </div>
  );
}