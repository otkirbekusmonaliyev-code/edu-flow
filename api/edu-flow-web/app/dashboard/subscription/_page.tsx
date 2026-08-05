'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/* ═══════════════════════════════════════════════
   CONFIG
   ═══════════════════════════════════════════════ */
const CFG = {
  phone: '+99894-109-33-50',
  telegram: 'https://t.me/+998941093350',
  amount: 200_000,
  currency: "so'm",
  card: '9860 XXXX XXXX XXXX',
  owner: 'EduFlow Support',
  cycleDays: 30,
};

/* ═══════════════════════════════════════════════
   API
   ═══════════════════════════════════════════════ */
const API = 'http://localhost:3000/api';

function getToken() {
  return typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
}

function headers() {
  const token = getToken();
  return { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) };
}

async function apiGet(path: string) {
  const res = await fetch(`${API}${path}`, { headers: headers() });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  return json?.data ?? json;
}

async function apiPost(path: string, body?: any) {
  const res = await fetch(`${API}${path}`, {
    method: 'POST', headers: headers(),
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json();
    const msg = err?.message?.message || err?.message || `HTTP ${res.status}`;
    throw new Error(Array.isArray(msg) ? msg.join(', ') : msg);
  }
  const json = await res.json();
  return json?.data ?? json;
}

/* ═══════════════════════════════════════════════
   TYPES
   ═══════════════════════════════════════════════ */
interface SubStatus {
  active: boolean;
  daysLeft: number;
  cycleEnd: string | null;
  cycleStart: string | null;
  pct: number;
}

interface Payment {
  id: string;
  amount: number;
  status: 'PENDING' | 'CONFIRMED' | 'REJECTED';
  screenshotUrl?: string;
  confirmedAt?: string;
  cycleEnd?: string;
  createdAt: string;
  note?: string;
}

/* ═══════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════ */
function fmtDate(d?: string | null) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('uz-UZ', { day: 'numeric', month: 'long', year: 'numeric' });
}

function ProgressRing({ pct, color, size = 170 }: { pct: number; color: string; size?: number }) {
  const stroke = 8;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <defs>
        <linearGradient id={`srg-${color.replace('#', '')}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity={0.3} />
          <stop offset="100%" stopColor={color} stopOpacity={1} />
        </linearGradient>
      </defs>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={`url(#srg-${color.replace('#', '')})`} strokeWidth={stroke}
        strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 1.3s cubic-bezier(0.16,1,0.3,1)', filter: `drop-shadow(0 0 8px ${color}44)` }} />
    </svg>
  );
}

/* ═══════════════════════════════════════════════
   MAIN
   ═══════════════════════════════════════════════ */
export default function SubscriptionPage() {
  const [status, setStatus] = useState<SubStatus | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'status' | 'pay' | 'history'>('status');

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [note, setNote] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [payErr, setPayErr] = useState('');
  const [copied, setCopied] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [s, p] = await Promise.all([
        apiGet('/subscription/status'),
        apiGet('/subscription/payments'),
      ]);
      setStatus(s);
      setPayments(Array.isArray(p) ? p : []);
    } catch {
      setStatus({ active: false, daysLeft: 0, cycleEnd: null, cycleStart: null, pct: 100 });
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { const t = setInterval(load, 30_000); return () => clearInterval(t); }, [load]);

  const acceptFile = (f: File | undefined) => {
    if (!f) return;
    if (!f.type.startsWith('image/')) { setPayErr('Faqat rasm fayllari qabul qilinadi'); return; }
    if (f.size > 5 * 1024 * 1024) { setPayErr('Fayl hajmi 5MB dan oshmasligi kerak'); return; }
    setFile(f); setPreview(URL.createObjectURL(f)); setPayErr('');
  };

  const handleSubmit = async () => {
    if (!file) { setPayErr('Screenshot yuklang'); return; }
    setUploading(true); setPayErr('');
    try {
      const base64 = await new Promise<string>((res, rej) => {
        const reader = new FileReader();
        reader.onload = () => res(reader.result as string);
        reader.onerror = rej;
        reader.readAsDataURL(file);
      });
      const uploadRes = await apiPost('/subscription/upload-screenshot', { file: base64, filename: file.name, mimeType: file.type });
      const screenshotUrl = uploadRes?.url ?? '';
      await apiPost('/subscription/request', { screenshotUrl, note: note.trim() || undefined });
      setSubmitted(true);
    } catch (e: any) { setPayErr(e?.message || 'Xatolik yuz berdi'); }
    finally { setUploading(false); }
  };

  const copyCard = () => {
    navigator.clipboard.writeText(CFG.card.replace(/\s/g, ''));
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  const hasPending = payments.some(p => p.status === 'PENDING');
  const trackColor = !status?.active ? '#ff3c78' : (status.daysLeft ?? 0) <= 2 ? '#ff3c78' : (status.daysLeft ?? 0) <= 5 ? '#ffb84d' : '#00ff88';

  return (
    <div className="page-root">
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes dotPulse { 0%,100%{box-shadow:0 0 0 0 rgba(0,255,136,0.4)} 50%{box-shadow:0 0 0 8px rgba(0,255,136,0)} }
        @keyframes slideDown { from{opacity:0;transform:translateY(-10px)} to{opacity:1;transform:translateY(0)} }
        .anim { animation: fadeUp 0.5s ease both; }
        .sub-tabs { display: flex; gap: 6px; padding: 4px; background: rgba(10,14,24,0.6); border: 1px solid rgba(0,212,255,0.06); border-radius: 20px; width: fit-content; backdrop-filter: blur(12px); }
        .sub-tab { height: 36px; padding: 0 20px; border-radius: 18px; border: none; cursor: pointer; font-size: 12.5px; font-weight: 600; transition: all 0.2s; background: transparent; color: #5a6a80; font-family: inherit; }
        .sub-tab.on { background: linear-gradient(135deg, #00d4ff, #0099cc); color: #060b14; box-shadow: 0 2px 12px rgba(0,212,255,0.3); }
        .sub-tab:hover:not(.on) { color: #8892b0; background: rgba(255,255,255,0.03); }
        .card { background: rgba(10,14,24,0.8); border: 1px solid rgba(0,212,255,0.08); border-radius: 20px; padding: 24px; backdrop-filter: blur(16px); }
        .card.accent { border-color: rgba(0,255,136,0.12); }
        .upload-zone { border: 2px dashed rgba(0,212,255,0.12); border-radius: 18px; padding: 40px 24px; text-align: center; cursor: pointer; transition: all 0.25s; }
        .upload-zone:hover { border-color: rgba(0,212,255,0.35); background: rgba(0,212,255,0.03); }
        .upload-zone.drag { border-color: #00d4ff; background: rgba(0,212,255,0.06); transform: scale(1.01); }
        .preview-wrap { position: relative; border-radius: 16px; overflow: hidden; border: 1px solid rgba(0,212,255,0.1); }
        .preview-img { width: 100%; max-height: 220px; object-fit: contain; display: block; background: rgba(0,0,0,0.3); }
        .preview-remove { position: absolute; top: 10px; right: 10px; width: 30px; height: 30px; border-radius: 10px; background: rgba(10,14,24,0.9); border: 1px solid rgba(255,60,120,0.3); color: #ff3c78; cursor: pointer; display: flex; align-items: center; justify-content: center; backdrop-filter: blur(8px); transition: all 0.2s; }
        .preview-remove:hover { background: rgba(255,60,120,0.2); border-color: #ff3c78; }
        .step-row { display: flex; gap: 14px; align-items: flex-start; padding-bottom: 20px; position: relative; }
        .step-row:last-child { padding-bottom: 0; }
        .step-row::before { content: ''; position: absolute; left: 15px; top: 32px; bottom: 0; width: 2px; background: rgba(0,212,255,0.1); }
        .step-row:last-child::before { display: none; }
        .step-num { width: 30px; height: 30px; border-radius: 50%; flex-shrink: 0; background: rgba(0,212,255,0.08); border: 1px solid rgba(0,212,255,0.15); color: #00d4ff; font-size: 12px; font-weight: 700; display: flex; align-items: center; justify-content: center; z-index: 1; }
        .step-title { font-size: 13px; font-weight: 600; color: #e8f0ff; margin-bottom: 3px; }
        .step-desc { font-size: 12px; color: #5a6a80; line-height: 1.5; }
        .hist-item { position: relative; padding: 16px 18px 16px 22px; border-radius: 16px; background: rgba(10,14,24,0.7); border: 1px solid rgba(0,212,255,0.06); display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 10px; overflow: hidden; }
        .hist-bar { position: absolute; left: 0; top: 0; bottom: 0; width: 3px; border-radius: 0 2px 2px 0; }
        .hist-bar.CONFIRMED { background: #00ff88; box-shadow: 0 0 8px rgba(0,255,136,0.4); }
        .hist-bar.REJECTED { background: #ff3c78; box-shadow: 0 0 8px rgba(255,60,120,0.4); }
        .hist-bar.PENDING { background: #ffb84d; box-shadow: 0 0 8px rgba(255,184,77,0.4); }
        .alert-box { display: flex; align-items: flex-start; gap: 12px; padding: 16px 20px; border-radius: 18px; }
        .alert-box.warn { background: rgba(255,184,77,0.06); border: 1px solid rgba(255,184,77,0.15); }
        .alert-box.danger { background: rgba(255,60,120,0.06); border: 1px solid rgba(255,60,120,0.15); }
        .card-num { font-family: 'JetBrains Mono', monospace; font-size: 21px; font-weight: 700; letter-spacing: 0.06em; color: #e8f0ff; }
      `}</style>

      {/* HEADER */}
      <div className="page-header anim" style={{ animationDelay: '0ms' }}>
        <div>
          <h1 className="page-title">Obuna holati</h1>
          <p className="page-sub">EduFlow CRM litsenziyasi va to'lov tizimi</p>
        </div>
        {status && (
          <span className={`badge ${status.active ? 'badge-success' : 'badge-danger'}`}>
            <span className="badge-dot" />{status.active ? 'Faol' : 'Bloklangan'}
          </span>
        )}
      </div>

      {/* TABS */}
      <div className="sub-tabs anim" style={{ animationDelay: '80ms' }}>
        {(['status', 'pay', 'history'] as const).map(key => (
          <button key={key} className={`sub-tab ${tab === key ? 'on' : ''}`} onClick={() => setTab(key)}>
            {key === 'status' ? 'Holat' : key === 'pay' ? "To'lov qilish" : 'Tarix'}
          </button>
        ))}
      </div>

      {/* STATUS TAB */}
      {tab === 'status' && (
        <>
          {!status?.active && (
            <div className="alert-box danger anim" style={{ animationDelay: '120ms' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ff3c78" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#ff3c78', marginBottom: 4 }}>Obuna faol emas</div>
                <div style={{ fontSize: 12.5, color: '#8892b0' }}>To'lov qiling yoki <a href={CFG.telegram} target="_blank" style={{ color: '#00d4ff' }}>{CFG.phone}</a> raqamiga murojaat qiling.</div>
              </div>
            </div>
          )}
          {status?.active && (status.daysLeft ?? 0) <= 5 && (
            <div className={`alert-box ${(status.daysLeft ?? 0) <= 2 ? 'danger' : 'warn'} anim`} style={{ animationDelay: '120ms' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={(status.daysLeft ?? 0) <= 2 ? '#ff3c78' : '#ffb84d'} strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: (status.daysLeft ?? 0) <= 2 ? '#ff3c78' : '#ffb84d', marginBottom: 4 }}>
                  {(status.daysLeft ?? 0) <= 2 ? `Faqat ${status.daysLeft} kun qoldi!` : `${status.daysLeft} kun ichida to'lov qiling`}
                </div>
                <button className="btn btn-primary btn-sm" onClick={() => setTab('pay')}>To'lov qilish</button>
              </div>
            </div>
          )}

          <div className="card anim" style={{ animationDelay: '160ms', textAlign: 'center', padding: '36px 24px' }}>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', color: '#5a6a80', textTransform: 'uppercase', marginBottom: 28 }}>
              {status?.active ? "Keyingi to'lovgacha" : 'Obuna tugagan'}
            </div>
            <div style={{ position: 'relative', width: 170, height: 170, margin: '0 auto' }}>
              <ProgressRing pct={status?.active ? (100 - (status.pct ?? 0)) : 0} color={trackColor} />
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ fontSize: 48, fontWeight: 800, color: trackColor, lineHeight: 1, letterSpacing: '-0.03em' }}>{status?.active ? (status.daysLeft ?? 0) : 0}</div>
                <div style={{ fontSize: 11, color: '#5a6a80', marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>kun qoldi</div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24, paddingTop: 18, borderTop: '1px solid rgba(255,255,255,0.04)', fontSize: 11, color: '#5a6a80' }}>
              <span>{fmtDate(status?.cycleStart)}</span>
              <span style={{ color: trackColor, fontWeight: 600 }}>{status?.pct ?? 100}%</span>
              <span>{fmtDate(status?.cycleEnd)}</span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }} className="anim">
            <div className="card">
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', color: '#5a6a80', textTransform: 'uppercase', marginBottom: 14 }}>Murojaat</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: '#e8f0ff', marginBottom: 4 }}>{CFG.phone}</div>
              <div style={{ fontSize: 12, color: '#5a6a80', marginBottom: 16 }}>Telegram / Qo'ng'iroq</div>
              <a href={CFG.telegram} target="_blank" className="btn btn-secondary" style={{ width: '100%', textDecoration: 'none', justifyContent: 'center' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>Telegram
              </a>
            </div>
            <div className="card">
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', color: '#5a6a80', textTransform: 'uppercase', marginBottom: 14 }}>Tafsilot</div>
              {[
                { l: 'Sikl', v: `${CFG.cycleDays} kun` },
                { l: "Oylik to'lov", v: `${CFG.amount.toLocaleString()} ${CFG.currency}`, c: '#00ff88' },
                { l: 'Holat', v: status?.active ? 'Faol' : 'Bloklangan', c: status?.active ? '#00ff88' : '#ff3c78' },
                { l: 'Tugash', v: fmtDate(status?.cycleEnd) },
              ].map((r, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: i < 3 ? '1px solid rgba(255,255,255,0.03)' : 'none', fontSize: 12.5 }}>
                  <span style={{ color: '#5a6a80' }}>{r.l}</span><span style={{ fontWeight: 600, color: r.c ?? '#e8f0ff' }}>{r.v}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* PAY TAB */}
      {tab === 'pay' && (
        <>
          {hasPending && !submitted && (
            <div className="alert-box warn anim"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ffb84d" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg><div><div style={{ fontSize: 13, fontWeight: 600, color: '#ffb84d' }}>Kutayotgan to'lov bor</div><div style={{ fontSize: 12, color: '#8892b0', marginTop: 2 }}>Oldingi so'rovingiz admin tomonidan ko'rib chiqilmoqda.</div></div></div>
          )}

          {submitted ? (
            <div className="card anim" style={{ textAlign: 'center', padding: '48px 24px' }}>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(0,255,136,0.08)', border: '2px solid rgba(0,255,136,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#00ff88" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
              <div style={{ fontSize: 18, fontWeight: 700, color: '#e8f0ff', marginBottom: 8 }}>So'rov yuborildi!</div>
              <div style={{ fontSize: 13, color: '#8892b0', maxWidth: 320, margin: '0 auto', lineHeight: 1.7 }}>Admin screenshot'ni ko'rib, Telegram orqali tasdiqlaydi.</div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 20 }}>
                <button className="btn btn-secondary" onClick={() => { setSubmitted(false); setFile(null); setPreview(''); setNote(''); }}>Yangi so'rov</button>
                <button className="btn btn-primary" onClick={() => setTab('history')}>Tarixni ko'rish</button>
              </div>
            </div>
          ) : (
            <>
              <div className="card accent anim" style={{ animationDelay: '100ms' }}>
                <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', color: '#5a6a80', textTransform: 'uppercase', marginBottom: 14 }}>To'lov kartasi</div>
                <div style={{ padding: '18px 22px', borderRadius: 16, background: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14, marginBottom: 16 }}>
                  <div><div className="card-num">{CFG.card}</div><div style={{ fontSize: 11, color: '#5a6a80', marginTop: 4 }}>{CFG.owner}</div></div>
                  <button onClick={copyCard} style={{ padding: '6px 14px', borderRadius: 12, background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.15)', color: '#00d4ff', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>{copied ? 'Nusxalandi ✓' : 'Nusxalash'}</button>
                </div>
                <div style={{ padding: '14px 18px', borderRadius: 14, background: 'rgba(0,255,136,0.04)', border: '1px solid rgba(0,255,136,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: '#5a6a80' }}>Oylik to'lov</span>
                  <span style={{ fontSize: 22, fontWeight: 800, color: '#00ff88' }}>{CFG.amount.toLocaleString()} <span style={{ fontSize: 12, fontWeight: 500 }}>{CFG.currency}</span></span>
                </div>
              </div>

              <div className="card anim" style={{ animationDelay: '140ms' }}>
                <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', color: '#5a6a80', textTransform: 'uppercase', marginBottom: 14 }}>To'lov screenshoti</div>
                {preview ? (
                  <div className="preview-wrap" style={{ marginBottom: 14 }}>
                    <img src={preview} alt="screenshot" className="preview-img" />
                    <button className="preview-remove" onClick={() => { setFile(null); setPreview(''); }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    </button>
                  </div>
                ) : (
                  <div className={`upload-zone ${file ? 'has' : ''} ${dragOver ? 'drag' : ''}`}
                    onClick={() => fileRef.current?.click()}
                    onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={e => { e.preventDefault(); setDragOver(false); acceptFile(e.dataTransfer.files?.[0]); }}>
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#5a6a80" strokeWidth="1.5" style={{ margin: '0 auto 12px' }}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: '#8892b0', marginBottom: 4 }}>Rasmni tashlang yoki bosing</div>
                    <div style={{ fontSize: 11, color: '#5a6a80' }}>PNG, JPG — maksimal 5MB</div>
                  </div>
                )}
                <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => acceptFile(e.target.files?.[0])} />
                <div className="field" style={{ marginTop: 14 }}>
                  <label className="label">Izoh (ixtiyoriy)</label>
                  <input className="input" placeholder="To'lov haqida qo'shimcha ma'lumot..." value={note} onChange={e => setNote(e.target.value)} />
                </div>
                {payErr && <div style={{ padding: '10px 14px', borderRadius: 12, background: 'rgba(255,60,120,0.06)', border: '1px solid rgba(255,60,120,0.15)', color: '#ff3c78', fontSize: 12.5, display: 'flex', alignItems: 'center', gap: 8, marginTop: 14 }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>{payErr}</div>}
                <button className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 18 }} onClick={handleSubmit} disabled={uploading || !file || hasPending}>
                  {uploading ? 'Yuklanmoqda...' : "So'rov yuborish"}
                </button>
              </div>

              <div className="card anim" style={{ animationDelay: '180ms' }}>
                <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', color: '#5a6a80', textTransform: 'uppercase', marginBottom: 16 }}>To'lov qadamlari</div>
                {[
                  { t: "Kartaga o'tkazing", d: `${CFG.amount.toLocaleString()} ${CFG.currency} miqdorida to'lov qiling` },
                  { t: 'Screenshot yuboring', d: "To'lov tasdig'ini forma orqali yuklang" },
                  { t: 'Admin tekshiradi', d: 'Telegram orqali ko\'rib chiqiladi' },
                  { t: 'Obuna yangilanadi', d: 'Tasdiqlangach avtomatik faollashadi' },
                ].map((s, i) => (
                  <div key={i} className="step-row">
                    <div className="step-num">{i + 1}</div>
                    <div><div className="step-title">{s.t}</div><div className="step-desc">{s.d}</div></div>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}

      {/* HISTORY TAB */}
      {tab === 'history' && (
        <div className="anim" style={{ animationDelay: '100ms' }}>
          {payments.length === 0 ? (
            <div className="empty-state"><div className="empty-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg></div><div className="empty-title">To'lovlar tarixi bo'sh</div><div className="empty-desc">Hali birorta to'lov amalga oshirilmagan</div></div>
          ) : (
            payments.map((p, i) => (
              <div key={p.id} className="hist-item" style={{ animation: `fadeUp 0.4s ease ${i * 40}ms both` }}>
                <div className={`hist-bar ${p.status}`} />
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#e8f0ff', marginBottom: 4 }}>{p.amount.toLocaleString()} so'm</div>
                  <div style={{ fontSize: 12, color: '#5a6a80' }}>{fmtDate(p.createdAt)}{p.note && <span> — {p.note}</span>}</div>
                  {p.status === 'CONFIRMED' && p.cycleEnd && <div style={{ fontSize: 11, color: '#3a4a60', marginTop: 3 }}>Obuna: {fmtDate(p.createdAt)} → {fmtDate(p.cycleEnd)}</div>}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                  <span className={`badge ${p.status === 'CONFIRMED' ? 'badge-success' : p.status === 'REJECTED' ? 'badge-danger' : 'badge-warning'}`}>
                    <span className="badge-dot" />{p.status === 'CONFIRMED' ? 'Tasdiqlangan' : p.status === 'REJECTED' ? 'Rad etilgan' : 'Kutilmoqda'}
                  </span>
                  {p.screenshotUrl && <a href={p.screenshotUrl} target="_blank" style={{ fontSize: 11, color: '#00d4ff' }}>Screenshot</a>}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}